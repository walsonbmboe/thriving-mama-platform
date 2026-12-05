"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import HotlineList from "@/components/crisis/HotlineList";
import { useAuth } from "@/lib/auth/AuthContext";
import { authFetch } from "@/lib/auth/authFetch";
import { useProfile } from "@/lib/auth/useProfile";
import { epdsQuestions, epdsQuestionsFr, mockEPDSHistory } from "@/lib/mock-data/epds";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { usePageText } from "@/lib/i18n/usePageText";
import { epdsText, type EpdsText } from "./i18n";

const EPDS_ENDPOINT = "/.netlify/functions/epds";

type RiskLevel = "low" | "moderate" | "high";

// Shape returned by the EPDS API (GET history items).
interface EPDSApiResult {
  userId: string;
  timestamp: string;
  score: number;
  answers: number[];
  riskLevel: RiskLevel;
  selfHarmScore: number;
  createdAt: string;
}

// Normalized shape used by the chart + history list. Handles both the API
// result shape (timestamp) and the mock shape (id/date).
interface HistoryEntry {
  key: string;
  score: number;
  date: string;
}

// Shape stored from the POST response.
interface SubmitResult {
  score: number;
  riskLevel: RiskLevel;
  recommendBooking: boolean;
  crisisEscalation: boolean;
  selfHarmFlagged: boolean;
}

function normalizeApiResults(items: EPDSApiResult[]): HistoryEntry[] {
  return items.map((item, index) => ({
    key: `${item.userId}-${item.timestamp}-${index}`,
    score: item.score,
    // ISO timestamp -> YYYY-MM-DD
    date: (item.timestamp || item.createdAt || "").slice(0, 10),
  }));
}

function normalizeMockResults(): HistoryEntry[] {
  return mockEPDSHistory.map((item) => ({
    key: item.id,
    score: item.score,
    date: item.date,
  }));
}

function getScoreMessage(score: number, t: EpdsText) {
  if (score < 10)
    return { ...t.low, color: "text-accent-600", bg: "bg-accent-50" };
  if (score < 13)
    return { ...t.moderate, color: "text-sunshine-600", bg: "bg-sunshine-50" };
  return { ...t.high, color: "text-red-600", bg: "bg-red-50" };
}

function EPDSContent() {
  const { user } = useAuth();
  const t = usePageText(epdsText);
  const { language } = useLanguage();
  // Only validated wordings are used. French switches over once the
  // official text is added; everyone else sees the English original.
  const useFrenchQuestions = language === "fr" && epdsQuestionsFr !== null;
  const questions = useFrenchQuestions ? epdsQuestionsFr! : epdsQuestions;
  const showEnglishNote = !useFrenchQuestions && t.questionsInEnglishNote;
  const searchParams = useSearchParams();
  const fromOnboarding = searchParams.get("source") === "onboarding";

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    new Array(10).fill(null)
  );
  const [showResult, setShowResult] = useState(false);
  const [showHistory, setShowHistory] = useState(true);

  const [epdsHistory, setEpdsHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);

  const userId = user?.userId;
  const { profile } = useProfile();

  const loadHistory = useCallback(async () => {
    if (!userId) {
      // No authenticated user yet - fall back to mock data for dev.
      setEpdsHistory(normalizeMockResults());
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await authFetch(EPDS_ENDPOINT);
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      const data = (await res.json()) as { results?: EPDSApiResult[] };
      const results = data.results ?? [];
      if (results.length === 0) {
        // Empty history - use the mock data as a dev fallback.
        setEpdsHistory(normalizeMockResults());
      } else {
        setEpdsHistory(normalizeApiResults(results));
      }
    } catch (err) {
      console.error("Failed to load EPDS history:", err);
      setEpdsHistory(normalizeMockResults());
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleAnswer = (value: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = value;
    setAnswers(newAnswers);

    if (currentQuestion < 9) {
      setTimeout(() => setCurrentQuestion((prev) => prev + 1), 300);
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;

    const numericAnswers = answers.map((a) => a ?? 0);

    // Optimistic client-side score in case the API is unavailable.
    const clientScore = numericAnswers.reduce((sum, val) => sum + val, 0);
    const clientSelfHarm = numericAnswers[9] >= 1;

    setSubmitting(true);
    try {
      if (!userId) {
        throw new Error("No authenticated user");
      }
      const res = await authFetch(EPDS_ENDPOINT, {
        method: "POST",
        body: JSON.stringify({ answers: numericAnswers }),
      });
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      const data = (await res.json()) as SubmitResult & { success: boolean };
      setSubmitResult({
        score: data.score,
        riskLevel: data.riskLevel,
        recommendBooking: data.recommendBooking,
        crisisEscalation: data.crisisEscalation,
        selfHarmFlagged: data.selfHarmFlagged,
      });
      // Refresh history so the new result shows up.
      await loadHistory();
    } catch (err) {
      console.error("Failed to submit EPDS screening:", err);
      // Fall back to a client-side computed result so the user still sees
      // meaningful guidance.
      const riskLevel: RiskLevel =
        clientScore >= 13 ? "high" : clientScore >= 10 ? "moderate" : "low";
      setSubmitResult({
        score: clientScore,
        riskLevel,
        recommendBooking: clientScore >= 10,
        crisisEscalation: clientScore >= 13 || clientSelfHarm,
        selfHarmFlagged: clientSelfHarm,
      });
    } finally {
      setSubmitting(false);
      setShowResult(true);
      setShowHistory(false);
    }
  };

  const resetScreening = () => {
    setShowResult(false);
    setShowHistory(true);
    setCurrentQuestion(0);
    setAnswers(new Array(10).fill(null));
    setSubmitResult(null);
  };

  const allAnswered = answers.every((a) => a !== null);

  // ------------------------------------------------------------------
  // RESULT VIEW
  // ------------------------------------------------------------------
  if (showResult && submitResult) {
    const score = submitResult.score;
    const result = getScoreMessage(score, t);
    // Her country comes from her onboarding profile (not her login token).
    const countryCode = profile?.countryCode ?? undefined;
    return (
      <div>
        <div className="mb-8">
          <h1 className="font-heading text-2xl font-bold text-warm-gray-900">
            {t.resultsTitle}
          </h1>
        </div>
        <Card className={`max-w-lg mx-auto ${result.bg}`}>
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white flex items-center justify-center shadow-sm">
              <span className={`text-3xl font-bold ${result.color}`}>
                {score}
              </span>
            </div>
            <p className="text-sm text-warm-gray-500 mb-2">{t.outOf30}</p>
            <h2 className={`font-heading text-xl font-bold ${result.color} mb-3`}>
              {result.level}
            </h2>
            <p className="text-warm-gray-600 mb-6">{result.message}</p>

            {submitResult.crisisEscalation ? (
              <div className="mb-6 text-left rounded-2xl border-2 border-red-200 bg-white p-5">
                <HotlineList
                  countryCode={countryCode}
                  introMessage={
                    submitResult.score >= 13 ? t.crisisIntroHigh : t.crisisIntroSelfHarm
                  }
                />
                <div className="flex flex-col gap-3 mt-5">
                  <Button
                    variant="primary"
                    onClick={() => (window.location.href = "/mother/chat")}
                  >
                    {t.talkToCoach}
                  </Button>
                </div>
              </div>
            ) : submitResult.recommendBooking ? (
              <Button
                variant="primary"
                onClick={() => (window.location.href = "/mother/booking")}
              >
                {t.bookCounselor}
              </Button>
            ) : (
              <p className="text-sm text-accent-600 font-medium mb-2">
                {t.keepGoing}
              </p>
            )}

            {fromOnboarding ? (
              <Button
                variant="ghost"
                className="mt-3"
                onClick={() => (window.location.href = "/mother")}
              >
                {t.continueDashboard}
              </Button>
            ) : (
              <Button variant="ghost" className="mt-3" onClick={resetScreening}>
                {t.backToHistory}
              </Button>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // QUESTION VIEW
  // ------------------------------------------------------------------
  if (!showHistory) {
    const question = questions[currentQuestion];
    return (
      <div>
        <div className="mb-8">
          <h1 className="font-heading text-2xl font-bold text-warm-gray-900">
            {t.title}
          </h1>
          <p className="text-sm text-warm-gray-500">
            {t.questionOf.replace("{n}", String(currentQuestion + 1))}
          </p>
        </div>

        {/* Official EPDS instruction: answer for the past 7 days */}
        <div className="max-w-lg mx-auto mb-4 rounded-xl bg-secondary-50 border border-secondary-200 p-3 text-sm text-warm-gray-700">
          {t.instructions}
          {showEnglishNote && (
            <p className="mt-2 text-xs text-warm-gray-500">{t.questionsInEnglishNote}</p>
          )}
        </div>

        {/* Progress bar */}
        <div className="w-full bg-warm-gray-200 rounded-full h-2 mb-8 max-w-lg mx-auto">
          <div
            className="bg-gradient-to-r from-primary-400 to-secondary-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / 10) * 100}%` }}
          />
        </div>

        <Card className="max-w-lg mx-auto">
          <h2 className="font-heading text-lg font-bold text-warm-gray-800 mb-6">
            {question.question}
          </h2>
          <div className="space-y-3">
            {question.options.map((option) => (
              <button
                key={option.label}
                onClick={() => handleAnswer(option.value)}
                className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all ${
                  answers[currentQuestion] === option.value
                    ? "border-primary-500 bg-primary-50"
                    : "border-warm-gray-100 hover:border-warm-gray-200"
                }`}
              >
                <span className="text-sm text-warm-gray-700">
                  {option.label}
                </span>
              </button>
            ))}
          </div>

          <div className="flex justify-between mt-6 pt-4 border-t border-warm-gray-100">
            <Button
              variant="ghost"
              onClick={() =>
                setCurrentQuestion(Math.max(0, currentQuestion - 1))
              }
              disabled={currentQuestion === 0}
            >
              {t.previous}
            </Button>
            {currentQuestion === 9 && allAnswered && (
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? t.submitting : t.submit}
              </Button>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // HISTORY VIEW (default)
  // ------------------------------------------------------------------
  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-warm-gray-900">
            {t.title}
          </h1>
          <p className="text-sm text-warm-gray-500">{t.subtitle}</p>
        </div>
        <Button onClick={() => setShowHistory(false)}>{t.takeNew}</Button>
      </div>

      {/* Score History Chart */}
      <Card className="mb-6">
        <h2 className="font-heading text-lg font-bold text-warm-gray-800 mb-4">
          {t.scoreHistory}
        </h2>
        {loading ? (
          <p className="text-sm text-warm-gray-500">{t.loadingHistory}</p>
        ) : (
          <div className="flex items-end gap-4 h-48">
            {epdsHistory
              .slice()
              .reverse()
              .map((result) => {
                const height = (result.score / 30) * 100;
                const color =
                  result.score >= 13
                    ? "bg-red-400"
                    : result.score >= 10
                    ? "bg-sunshine-400"
                    : "bg-accent-400";
                return (
                  <div
                    key={result.key}
                    className="flex-1 flex flex-col items-center justify-end h-full"
                  >
                    <span className="text-xs font-bold text-warm-gray-700 mb-1">
                      {result.score}
                    </span>
                    <div
                      className={`w-full rounded-t-lg ${color} transition-all`}
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-xs text-warm-gray-500 mt-2">
                      {result.date.slice(5)}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
        <div className="flex gap-4 mt-4 pt-4 border-t border-warm-gray-100 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-accent-400" /> {t.legendLow}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-sunshine-400" /> {t.legendModerate}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-red-400" /> {t.legendHigh}
          </span>
        </div>
      </Card>

      {/* History List */}
      <Card>
        <h2 className="font-heading text-lg font-bold text-warm-gray-800 mb-4">
          {t.pastResults}
        </h2>
        {loading ? (
          <p className="text-sm text-warm-gray-500">{t.loadingHistory}</p>
        ) : (
          <div className="space-y-3">
            {epdsHistory.map((result) => {
              const scoreInfo = getScoreMessage(result.score, t);
              return (
                <div
                  key={result.key}
                  className="flex items-center justify-between py-3 border-b border-warm-gray-50 last:border-0"
                >
                  <div>
                    <p className="font-medium text-warm-gray-800">
                      {result.date}
                    </p>
                    <p className={`text-sm font-semibold ${scoreInfo.color}`}>
                      {scoreInfo.level}
                    </p>
                  </div>
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${scoreInfo.bg}`}
                  >
                    <span className={`font-bold ${scoreInfo.color}`}>
                      {result.score}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

export default function EPDSPage() {
  return (
    <Suspense fallback={null}>
      <EPDSContent />
    </Suspense>
  );
}
