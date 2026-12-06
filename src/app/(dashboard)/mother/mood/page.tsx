"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { mockMoodHistory, moodLabels } from "@/lib/mock-data/mood";
import { useAuth } from "@/lib/auth/AuthContext";
import { authFetch } from "@/lib/auth/authFetch";
import { usePageText } from "@/lib/i18n/usePageText";
import { moodText, type MoodText } from "./i18n";
import MoodIcon from "@/components/mood/MoodIcon";
import { isNetworkError, queueCheckin } from "@/lib/mood/outbox";

// A normalized entry shape the UI renders. We accept both the API item
// shape ({ timestamp, rating, note }) and the mock shape ({ date, rating,
// note }) and coerce everything into this.
interface DisplayMoodEntry {
  rating: number;
  date: string;
  note?: string | null;
}

// The raw item shape returned by GET /.netlify/functions/mood.
interface ApiMoodItem {
  userId: string;
  timestamp: string;
  rating: number;
  note: string | null;
  tags: string[];
  createdAt: string;
}

// Quick tags are saved in her language, so the AI Coach reads them as she wrote them.
const getQuickTags = (rating: number | null, t: MoodText): string[] => {
  if (rating === null) return [];
  if (rating <= 2) return t.tagsLow;
  if (rating === 3) return t.tagsOkay;
  return t.tagsGood;
};

// Format an ISO timestamp (or an existing date string) into a YYYY-MM-DD
// display value. Falls back to the raw value if it can't be parsed.
const toDisplayDate = (value: string): string => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toISOString().slice(0, 10);
};

// Normalize either an API item or a mock entry into DisplayMoodEntry.
const normalizeEntry = (entry: ApiMoodItem | { date: string; rating: number; note?: string }): DisplayMoodEntry => {
  const rawDate = "timestamp" in entry ? entry.timestamp : entry.date;
  return {
    rating: entry.rating,
    date: toDisplayDate(rawDate),
    note: entry.note ?? undefined,
  };
};

const MOOD_ENDPOINT = "/.netlify/functions/mood";

// Fallback data (newest-first) so the page still looks good in dev when the
// API is unavailable or returns nothing.
const fallbackHistory: DisplayMoodEntry[] = mockMoodHistory.map(normalizeEntry);

export default function MoodPage() {
  const { user } = useAuth();
  const t = usePageText(moodText);

  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [moodHistory, setMoodHistory] = useState<DisplayMoodEntry[]>(fallbackHistory);
  const [consecutiveLowMood, setConsecutiveLowMood] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedOffline, setSavedOffline] = useState(false);

  // Fetch the last 30 days of mood history for the current user. Newest-first
  // from the API. Falls back to mock data on failure or empty response.
  const fetchMoodHistory = useCallback(async () => {
    if (!user?.userId) return;

    setLoading(true);
    try {
      const res = await authFetch(`${MOOD_ENDPOINT}?days=30`);
      if (!res.ok) throw new Error(`Request failed with status ${res.status}`);

      const data = await res.json();
      const checkins: ApiMoodItem[] = Array.isArray(data?.checkins) ? data.checkins : [];

      if (checkins.length > 0) {
        setMoodHistory(checkins.map(normalizeEntry));
      } else {
        // Keep mock data as a fallback so the page still looks good in dev.
        setMoodHistory(fallbackHistory);
      }
    } catch (err) {
      console.error("Failed to load mood history:", err);
      setMoodHistory(fallbackHistory);
    } finally {
      setLoading(false);
    }
  }, [user?.userId]);

  useEffect(() => {
    fetchMoodHistory();
  }, [fetchMoodHistory]);

  // When check-ins saved offline have been sent, refresh the history.
  useEffect(() => {
    const onSynced = () => fetchMoodHistory();
    window.addEventListener("thriving-mama:mood-synced", onSynced);
    return () => window.removeEventListener("thriving-mama:mood-synced", onSynced);
  }, [fetchMoodHistory]);

  const handleSubmit = async () => {
    if (selectedRating === null) return;

    setError(null);
    setSavedOffline(false);

    if (!user?.userId) {
      setError("You need to be signed in to save a check-in.");
      return;
    }

    setLoading(true);
    try {
      const res = await authFetch(MOOD_ENDPOINT, {
        method: "POST",
        body: JSON.stringify({
          rating: selectedRating,
          note,
          tags: selectedTags,
        }),
      });

      if (!res.ok) throw new Error(`Request failed with status ${res.status}`);

      const data = await res.json();

      setConsecutiveLowMood(Boolean(data?.consecutiveLowMood));
      setSubmitted(true);

      // Refresh history so the chart and recent entries reflect the new check-in.
      await fetchMoodHistory();

      // Reset the composer for next time.
      setSelectedRating(null);
      setSelectedTags([]);
      setNote("");

      if (!data?.consecutiveLowMood) {
        setTimeout(() => setSubmitted(false), 6000);
      }
    } catch (err) {
      if (isNetworkError(err) && user?.userId && selectedRating !== null) {
        // No connection: keep it on this phone and send it when she's back online.
        queueCheckin(user.userId, {
          rating: selectedRating,
          note,
          tags: selectedTags,
          recordedAt: new Date().toISOString(),
        });
        setSavedOffline(true);
        setSubmitted(true);
        setSelectedRating(null);
        setSelectedTags([]);
        setNote("");
        setTimeout(() => setSubmitted(false), 6000);
      } else {
        console.error("Failed to save mood check-in:", err);
        setError(t.saveError);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) {
        const updated = prev.filter((t) => t !== tag);
        setNote(updated.join(", "));
        return updated;
      } else {
        const updated = [...prev, tag];
        setNote(updated.join(", "));
        return updated;
      }
    });
  };

  const getNoteLabel = () => {
    if (selectedRating === null) return t.noteDefault;
    if (selectedRating <= 2) return t.noteLow;
    if (selectedRating === 3) return t.noteOkay;
    return t.noteGood;
  };

  const getPlaceholder = () => {
    if (selectedRating !== null && selectedRating <= 2) return t.placeholderLow;
    if (selectedRating !== null && selectedRating >= 4) return t.placeholderGood;
    return t.placeholderDefault;
  };

  const maxRating = 5;
  // History is newest-first; the chart reads oldest -> newest (left -> right).
  const chartData = [...moodHistory].slice(0, 30).reverse();
  // Recent entries stay newest-first.
  const recentEntries = moodHistory.slice(0, 7);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold text-warm-gray-900">{t.title}</h1>
        <p className="text-sm text-warm-gray-500">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Check-in */}
        <Card className="lg:col-span-1">
          <h2 className="font-heading text-lg font-bold text-warm-gray-800 mb-4">
            {t.question}
          </h2>

          {submitted ? (
            <div className="text-center py-8">
              <span className="text-5xl">🌸</span>
              <p className="mt-4 font-semibold text-warm-gray-800">{t.thanks}</p>
              <p className="text-sm text-warm-gray-500 mt-1">{savedOffline ? t.savedOffline : t.thanksSub}</p>

              {consecutiveLowMood && (
                <div className="mt-6 text-left rounded-2xl border border-primary-100 bg-primary-50/60 p-5">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">🫂</span>
                    <div>
                      <p className="font-semibold text-warm-gray-800">{t.lowDaysTitle}</p>
                      <p className="text-sm text-warm-gray-600 mt-1">{t.lowDaysBody}</p>
                      <div className="flex flex-col sm:flex-row gap-2 mt-4">
                        <Link href="/mother/epds" className="flex-1">
                          <Button variant="secondary" className="w-full">
                            {t.takeEpds}
                          </Button>
                        </Link>
                        <Link href="/mother/chat" className="flex-1">
                          <Button className="w-full">{t.talkToCoach}</Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-5 gap-2 mb-6">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => { setSelectedRating(rating); setSelectedTags([]); setNote(""); }}
                    className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all ${
                      selectedRating === rating
                        ? "border-primary-500 bg-primary-50 scale-105"
                        : "border-warm-gray-100 hover:border-warm-gray-200"
                    }`}
                    aria-label={t.rateAria.replace("{label}", t.labels[rating])}
                  >
                    <MoodIcon rating={rating} size={30} className="text-brown" />
                    <span className="text-xs mt-1 text-warm-gray-700 text-center leading-tight">{t.labels[rating]}</span>
                  </button>
                ))}
              </div>

              <div className="mb-4">
                <label htmlFor="mood-note" className="block text-sm font-medium text-warm-gray-700 mb-1">
                  {getNoteLabel()}
                </label>

                <div className="flex flex-wrap gap-2 mb-3">
                  {getQuickTags(selectedRating, t).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleTagToggle(tag)}
                      className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                        selectedTags.includes(tag)
                          ? "border-primary-500 bg-primary-50 text-primary-700 font-medium"
                          : "border-warm-gray-200 text-warm-gray-600 hover:border-warm-gray-300 hover:bg-warm-gray-50"
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                <textarea
                  id="mood-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-warm-gray-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-warm-gray-800 placeholder:text-warm-gray-400 resize-none"
                  placeholder={getPlaceholder()}
                />
              </div>

              {error && (
                <p className="mb-3 text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}

              <Button
                onClick={handleSubmit}
                disabled={selectedRating === null || loading}
                className="w-full"
              >
                {loading ? t.saving : t.submit}
              </Button>
            </>
          )}
        </Card>

        {/* Mood Chart */}
        <Card className="lg:col-span-2">
          <h2 className="font-heading text-lg font-bold text-warm-gray-800 mb-4">
            {t.historyTitle}
          </h2>

          {/* Simple bar chart */}
          <div className="flex items-end gap-1 h-48 px-2">
            {chartData.map((entry, index) => {
              const height = (entry.rating / maxRating) * 100;
              return (
                <div
                  key={index}
                  className="flex-1 flex flex-col items-center justify-end h-full"
                  title={`${entry.date}: ${t.labels[entry.rating] || "N/A"}${entry.note ? ` - ${entry.note}` : ""}`}
                >
                  <div
                    className="w-full rounded-t-sm bg-earth-300 transition-all hover:bg-earth-400"
                    style={{ height: `${height}%` }}
                  />
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex justify-between mt-4 text-xs text-warm-gray-500">
            <span>{t.daysAgo30}</span>
            <span>{t.today}</span>
          </div>

          <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-warm-gray-100">
            {Object.keys(moodLabels).map((rating) => (
              <span key={rating} className="flex items-center gap-1 text-xs text-warm-gray-600">
                <MoodIcon rating={Number(rating)} size={16} className="text-brown" />
                {t.labels[Number(rating)]}
              </span>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Entries */}
      <Card className="mt-6">
        <h2 className="font-heading text-lg font-bold text-warm-gray-800 mb-4">
          {t.recentTitle}
        </h2>
        <div className="space-y-3">
          {recentEntries.map((entry, index) => (
            <div key={`${entry.date}-${index}`} className="flex items-center gap-4 py-2 border-b border-warm-gray-50 last:border-0">
              <MoodIcon rating={entry.rating} size={28} className="text-brown" />
              <div className="flex-1">
                <p className="text-sm font-medium text-warm-gray-700">{entry.date}</p>
                {entry.note && (
                  <p className="text-sm text-warm-gray-500">{entry.note}</p>
                )}
              </div>
              <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${moodLabels[entry.rating]?.color}`}>
                {t.labels[entry.rating]}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
