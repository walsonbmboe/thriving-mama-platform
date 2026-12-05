"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { mockPeerMatches, mockPeerConnections, mockPeerMessages } from "@/lib/mock-data/peers";
import { CHALLENGES, COUNTRIES } from "@/app/onboarding/types";
import {
  peersApi,
  PeerApiError,
  type PeerConnection,
  type PeerMatch,
  type PeerMessage,
  type PeerProfile,
  type ReportReason,
} from "@/lib/peers/api";
import PeerAvatar from "@/components/peers/PeerAvatar";
import { PEER_AVATARS } from "@/lib/peers/avatars";
import { resizeToSquareJpeg } from "@/lib/peers/resizeImage";

// ---------- Labels ----------

const STAGE_LABELS: Record<string, string> = {
  pregnant: "Pregnant",
  "0-3m": "Baby 0-3 months",
  "3-6m": "Baby 3-6 months",
  "6-12m": "Baby 6-12 months",
  "12m+": "Baby 12+ months",
};

const LANGUAGE_LABELS: Record<string, string> = { en: "English", fr: "French", pcm: "Pidgin" };

const REPORT_REASONS: { id: ReportReason; label: string }[] = [
  { id: "harassment", label: "Harassment or bullying" },
  { id: "inappropriate", label: "Inappropriate or offensive messages" },
  { id: "spam", label: "Spam or selling something" },
  { id: "contact_sharing", label: "Asking for or sharing contact details" },
  { id: "safety_concern", label: "I'm worried about her safety" },
  { id: "other", label: "Something else" },
];

const GUIDELINES = [
  "Be kind and respectful. Every mother's journey is different.",
  "Share experiences, not medical advice. For health questions, speak to a doctor or counselor.",
  "Keep conversations here. Don't share phone numbers, emails, social media or home addresses.",
  "Keep what other mothers tell you private.",
  "If someone is in danger, encourage them to use Crisis Support or call emergency services.",
  "Use Block or Report if anyone makes you feel uncomfortable or unsafe.",
];

const challengeLabel = (id: string) => CHALLENGES.find((c) => c.id === id)?.label ?? id;
const countryName = (code: string) =>
  code && code !== "XX" ? COUNTRIES.find((c) => c.code === code)?.name ?? "" : "";
const formatTime = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};
const errorText = (err: unknown) =>
  err instanceof Error ? err.message : "Something went wrong. Please try again.";

// ---------- Profile view ----------

/** The details shown when a mother taps "View profile". */
interface ViewedPeer {
  name: string;
  babyStage: string;
  language: string;
  countryCode: string;
  challenges: string[];
  aboutMe: string | null;
  avatarId: string | null;
  photoUrl: string | null;
  /** Where she opened it from, so we can show the right buttons. */
  source: { kind: "match"; match: PeerMatch } | { kind: "connection"; conn: PeerConnection };
}

interface MyDetails {
  babyStage: string;
  language: string;
  countryCode: string;
  challenges: string[];
  aboutMe: string | null;
  avatarId: string | null;
  photoUrl: string | null;
}

const MAX_ABOUT_ME = 200;

/** What the two mothers share, plus the same score the server uses for matching. */
function compareWithMe(peer: ViewedPeer, me: MyDetails | null) {
  if (!me) return { inCommon: [] as string[], sharedChallenges: [] as string[], score: null as number | null };
  const inCommon: string[] = [];
  let score = 0;
  if (peer.babyStage && peer.babyStage === me.babyStage) {
    inCommon.push(STAGE_LABELS[peer.babyStage] ?? peer.babyStage);
    score += 40;
  }
  if (peer.language && peer.language === me.language) {
    inCommon.push(`Speaks ${LANGUAGE_LABELS[peer.language] ?? peer.language}`);
    score += 30;
  }
  if (peer.countryCode && peer.countryCode !== "XX" && peer.countryCode === me.countryCode) {
    inCommon.push(`Lives in ${countryName(peer.countryCode)}`);
    score += 15;
  }
  const sharedChallenges = peer.challenges.filter((c) => me.challenges.includes(c));
  score += Math.min(15, sharedChallenges.length * 5);
  return { inCommon, sharedChallenges, score };
}

const profileToDetails = (p: PeerProfile | null): MyDetails | null =>
  p
    ? {
        babyStage: p.baby_stage,
        language: p.language,
        countryCode: p.country_code,
        challenges: p.challenges ?? [],
        aboutMe: p.about_me ?? null,
        avatarId: p.avatar_id ?? null,
        photoUrl: p.photo_url ?? null,
      }
    : null;

// ---------- Demo data (only used by `npm run dev` when the function isn't running) ----------

const DEMO_LANG: Record<string, string> = { French: "fr", English: "en", Pidgin: "pcm" };
const DEMO_MATCHES: PeerMatch[] = mockPeerMatches.map((m, i) => ({
  peerId: m.id,
  displayName: m.name,
  babyStage: ["3-6m", "0-3m", "3-6m"][i] ?? "0-3m",
  language: DEMO_LANG[m.language] ?? "en",
  countryCode: "XX",
  challenges: m.challenges,
  aboutMe: i === 0 ? "First-time mum. Nights are hard, but I'm learning every day." : null,
  avatarId: ["sunflower", null, "butterfly"][i] ?? null,
  matchScore: m.matchScore,
}));
const DEMO_CONNECTIONS: PeerConnection[] = mockPeerConnections.map((c) => ({
  connectionId: c.threadId,
  status: "accepted",
  direction: "outgoing",
  peerId: c.peerId,
  peerName: c.peerName,
  peerBabyStage: "3-6m",
  peerLanguage: "fr",
  peerCountryCode: "CM",
  peerChallenges: ["sleep", "anxiety", "loneliness"],
  peerAboutMe: "Mum of two. Happy to share what helped me with sleep.",
  peerAvatarId: "hibiscus",
  peerPhotoUrl: null,
  lastMessage: c.lastMessage ?? null,
  lastMessageAt: c.lastMessageAt ?? null,
  createdAt: c.lastMessageAt ?? "",
}));
const DEMO_MESSAGES: PeerMessage[] = mockPeerMessages.map((m) => ({
  id: m.id,
  isMine: m.senderId === "user-001",
  senderId: m.senderId,
  content: m.content,
  createdAt: m.createdAt,
}));

// ---------- Page ----------

type Mode = "loading" | "join" | "ready" | "error";
type Notice = { kind: "success" | "warning" | "error"; text: string } | null;

const MESSAGE_POLL_MS = 10000;

export default function PeersPage() {
  const [mode, setMode] = useState<Mode>("loading");
  const [demo, setDemo] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  const [activeTab, setActiveTab] = useState<"connections" | "matches">("connections");
  const [matches, setMatches] = useState<PeerMatch[]>([]);
  const [connections, setConnections] = useState<PeerConnection[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<PeerMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const [myDetails, setMyDetails] = useState<MyDetails | null>(null);
  const [viewing, setViewing] = useState<ViewedPeer | null>(null);

  // "About me": typed on the join screen, or edited later.
  const [aboutDraft, setAboutDraft] = useState("");
  const [editAboutOpen, setEditAboutOpen] = useState(false);
  const [editAboutError, setEditAboutError] = useState<string | null>(null);
  const [savingAbout, setSavingAbout] = useState(false);

  // Avatar and photo (edited in the same "My profile" dialog).
  const [photosEnabled, setPhotosEnabled] = useState(false);
  const [avatarDraft, setAvatarDraft] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason | "">("");
  const [reportDetails, setReportDetails] = useState("");
  const [alsoBlock, setAlsoBlock] = useState(false);
  const [reporting, setReporting] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selected = connections.find((c) => c.connectionId === selectedId) ?? null;
  const incoming = connections.filter((c) => c.status === "pending" && c.direction === "incoming");
  const outgoing = connections.filter((c) => c.status === "pending" && c.direction === "outgoing");
  const active = connections.filter((c) => c.status === "accepted");

  const enterDemo = () => {
    setDemo(true);
    setMyDetails({
      babyStage: "3-6m",
      language: "fr",
      countryCode: "CM",
      challenges: ["sleep", "anxiety"],
      aboutMe: null,
      avatarId: null,
      photoUrl: null,
    });
    setMatches(DEMO_MATCHES);
    setConnections(DEMO_CONNECTIONS);
    setSelectedId(DEMO_CONNECTIONS[0]?.connectionId ?? null);
    setMode("ready");
  };

  const refreshAll = useCallback(async () => {
    const [m, c] = await Promise.all([peersApi.matches(), peersApi.connections()]);
    setMatches(m.matches);
    setConnections(c.connections);
  }, []);

  // First load: is she already in peer support?
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { profile, photosEnabled: photosOn } = await peersApi.profile();
        if (cancelled) return;
        setPhotosEnabled(Boolean(photosOn));
        if (!profile || !profile.is_active) {
          setMode("join");
          return;
        }
        setMyDetails(profileToDetails(profile));
        await refreshAll();
        if (!cancelled) setMode("ready");
      } catch (err) {
        if (cancelled) return;
        if (err instanceof PeerApiError && err.unavailable && process.env.NODE_ENV === "development") {
          enterDemo();
          return;
        }
        setPageError(errorText(err));
        setMode("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshAll]);

  // Load the open conversation, then check for new messages every 10 seconds.
  useEffect(() => {
    if (!selected || selected.status !== "accepted") {
      setMessages([]);
      return;
    }
    if (demo) {
      setMessages(selected.connectionId === DEMO_CONNECTIONS[0]?.connectionId ? DEMO_MESSAGES : []);
      return;
    }

    let cancelled = false;
    const load = async () => {
      try {
        const res = await peersApi.messages(selected.connectionId);
        if (!cancelled) setMessages(res.messages);
      } catch (err) {
        if (!cancelled) setNotice({ kind: "error", text: errorText(err) });
      }
    };
    load();
    const timer = setInterval(load, MESSAGE_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
    // Only re-run when the open conversation changes, not on every list refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.connectionId, selected?.status, demo]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length]);

  const demoNotice = () =>
    setNotice({
      kind: "warning",
      text: "Demo mode: this isn't saved. Run `netlify dev` to use the real peer service.",
    });

  // Runs an action, shows any error, and refreshes the lists afterwards.
  const runAction = async (key: string, action: () => Promise<unknown>, successText?: string) => {
    if (demo) return demoNotice();
    setBusy(key);
    setNotice(null);
    try {
      await action();
      await refreshAll();
      if (successText) setNotice({ kind: "success", text: successText });
    } catch (err) {
      setNotice({ kind: "error", text: errorText(err) });
    } finally {
      setBusy(null);
    }
  };

  // ---------- Handlers ----------

  const handleJoin = async () => {
    setJoining(true);
    setJoinError(null);
    try {
      await peersApi.join(aboutDraft.trim() || undefined);
      const { profile } = await peersApi.profile();
      setMyDetails(profileToDetails(profile));
      await refreshAll();
      setActiveTab("matches");
      setMode("ready");
    } catch (err) {
      setJoinError(errorText(err));
    } finally {
      setJoining(false);
    }
  };

  const handleConnect = (peer: PeerMatch) =>
    runAction(
      `connect-${peer.peerId}`,
      () => peersApi.connect(peer.peerId),
      `Request sent to ${peer.displayName}. You can chat once she accepts.`
    );

  const handleRespond = (conn: PeerConnection, accept: boolean) =>
    runAction(
      `respond-${conn.connectionId}`,
      async () => {
        await peersApi.respond(conn.connectionId, accept);
        if (accept) setSelectedId(conn.connectionId);
      },
      accept ? `You're now connected with ${conn.peerName}.` : undefined
    );

  const handleEnd = (conn: PeerConnection) => {
    const question =
      conn.status === "pending"
        ? `Cancel your request to ${conn.peerName}?`
        : `End your connection with ${conn.peerName}? You won't be able to message each other.`;
    if (!window.confirm(question)) return;
    runAction(`end-${conn.connectionId}`, async () => {
      await peersApi.end(conn.connectionId);
      if (selectedId === conn.connectionId) setSelectedId(null);
    });
  };

  const handleBlock = (conn: PeerConnection) => {
    if (
      !window.confirm(
        `Block ${conn.peerName}? You won't see each other in matches and can't message each other. She won't be told.`
      )
    )
      return;
    runAction(
      `block-${conn.peerId}`,
      async () => {
        await peersApi.block(conn.peerId);
        setSelectedId(null);
      },
      `${conn.peerName} has been blocked.`
    );
  };

  const handleSend = async () => {
    const content = draft.trim();
    if (!content || !selected || sending) return;
    if (demo) {
      setMessages((prev) => [
        ...prev,
        { id: `demo-${Date.now()}`, isMine: true, senderId: "me", content, createdAt: new Date().toISOString() },
      ]);
      setDraft("");
      return;
    }

    setSending(true);
    setNotice(null);
    try {
      const res = await peersApi.send(selected.connectionId, content);
      if (res.blocked || !res.message) {
        // Keep her text so she can edit out the contact details.
        setNotice({ kind: "warning", text: res.error || "This message could not be sent." });
        return;
      }
      setMessages((prev) => [...prev, res.message as PeerMessage]);
      setConnections((prev) =>
        prev.map((c) =>
          c.connectionId === selected.connectionId
            ? { ...c, lastMessage: content, lastMessageAt: res.message!.createdAt }
            : c
        )
      );
      setDraft("");
    } catch (err) {
      setNotice({ kind: "error", text: errorText(err) });
    } finally {
      setSending(false);
    }
  };

  const openReport = () => {
    setReportReason("");
    setReportDetails("");
    setAlsoBlock(false);
    setReportOpen(true);
  };

  const handleReport = async () => {
    if (!selected || !reportReason) return;
    if (demo) {
      setReportOpen(false);
      return demoNotice();
    }
    setReporting(true);
    try {
      await peersApi.report({
        peerId: selected.peerId,
        reason: reportReason,
        details: reportDetails.trim() || undefined,
        connectionId: selected.connectionId,
      });
      if (alsoBlock) {
        await peersApi.block(selected.peerId);
        setSelectedId(null);
        await refreshAll();
      }
      setReportOpen(false);
      setNotice({
        kind: "success",
        text: "Thank you for telling us. Our team will review this report.",
      });
    } catch (err) {
      setNotice({ kind: "error", text: errorText(err) });
    } finally {
      setReporting(false);
    }
  };

  const handleLeave = () => {
    if (
      !window.confirm(
        "Pause peer support? You'll be hidden from new matches. You can join again at any time."
      )
    )
      return;
    if (demo) return demoNotice();
    peersApi
      .leave()
      .then(() => {
        setMatches([]);
        setConnections([]);
        setSelectedId(null);
        setMode("join");
      })
      .catch((err) => setNotice({ kind: "error", text: errorText(err) }));
  };

  const openEditAbout = () => {
    setAboutDraft(myDetails?.aboutMe ?? "");
    setAvatarDraft(myDetails?.avatarId ?? null);
    setEditAboutError(null);
    setEditAboutOpen(true);
  };

  // Photos save straight away (they're uploaded files); text and avatar save with "Save".
  const handlePhotoChosen = async (file: File | undefined) => {
    if (!file) return;
    if (demo) return demoNotice();
    setPhotoBusy(true);
    setEditAboutError(null);
    try {
      const jpeg = await resizeToSquareJpeg(file);
      const url = await peersApi.uploadPhoto(jpeg);
      setMyDetails((prev) => (prev ? { ...prev, photoUrl: url } : prev));
    } catch (err) {
      setEditAboutError(errorText(err));
    } finally {
      setPhotoBusy(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  };

  const handleRemovePhoto = async () => {
    if (demo) return demoNotice();
    if (!window.confirm("Remove your photo?")) return;
    setPhotoBusy(true);
    setEditAboutError(null);
    try {
      await peersApi.removePhoto();
      setMyDetails((prev) => (prev ? { ...prev, photoUrl: null } : prev));
    } catch (err) {
      setEditAboutError(errorText(err));
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSaveAbout = async () => {
    if (demo) {
      setEditAboutOpen(false);
      return demoNotice();
    }
    setSavingAbout(true);
    setEditAboutError(null);
    try {
      const res = await peersApi.updateAbout(aboutDraft);
      if (avatarDraft !== (myDetails?.avatarId ?? null)) {
        await peersApi.setAvatar(avatarDraft);
      }
      setMyDetails((prev) => (prev ? { ...prev, aboutMe: res.aboutMe, avatarId: avatarDraft } : prev));
      setEditAboutOpen(false);
      setNotice({ kind: "success", text: "Your profile has been updated." });
    } catch (err) {
      // e.g. she included a phone number: keep the dialog open so she can fix it.
      setEditAboutError(errorText(err));
    } finally {
      setSavingAbout(false);
    }
  };

  const viewMatch = (match: PeerMatch) =>
    setViewing({
      name: match.displayName,
      babyStage: match.babyStage,
      language: match.language,
      countryCode: match.countryCode,
      challenges: match.challenges,
      aboutMe: match.aboutMe ?? null,
      avatarId: match.avatarId ?? null,
      photoUrl: null, // not connected yet, so no photo
      source: { kind: "match", match },
    });

  const viewConnection = (conn: PeerConnection) =>
    setViewing({
      name: conn.peerName,
      babyStage: conn.peerBabyStage,
      language: conn.peerLanguage,
      countryCode: conn.peerCountryCode,
      challenges: conn.peerChallenges ?? [],
      aboutMe: conn.peerAboutMe ?? null,
      avatarId: conn.peerAvatarId ?? null,
      photoUrl: conn.peerPhotoUrl ?? null, // the server only sends this once accepted
      source: { kind: "connection", conn },
    });

  // ---------- Render ----------

  const header = (
    <div className="mb-8">
      <h1 className="font-heading text-2xl font-bold text-warm-gray-900">Peer Connections</h1>
      <p className="text-sm text-warm-gray-500">
        Connect with mothers who understand your journey. You are not alone.
      </p>
    </div>
  );

  const guidelinesList = (
    <ul className="space-y-2">
      {GUIDELINES.map((rule) => (
        <li key={rule} className="flex gap-2 text-sm text-warm-gray-700">
          <span className="text-primary-500 font-bold" aria-hidden="true">
            &bull;
          </span>
          <span>{rule}</span>
        </li>
      ))}
    </ul>
  );

  if (mode === "loading") {
    return (
      <div>
        {header}
        <Card>
          <p className="text-sm text-warm-gray-500">Loading peer support...</p>
        </Card>
      </div>
    );
  }

  if (mode === "error") {
    return (
      <div>
        {header}
        <Card className="border-red-200 bg-red-50">
          <p className="text-sm text-red-700">{pageError}</p>
          <Button size="sm" variant="outline" className="mt-4" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </Card>
      </div>
    );
  }

  if (mode === "join") {
    return (
      <div>
        {header}
        <Card className="max-w-2xl">
          <h2 className="font-heading text-lg font-bold text-warm-gray-900 mb-2">
            Join peer support
          </h2>
          <p className="text-sm text-warm-gray-600 mb-4">
            We&apos;ll match you with mothers at a similar stage, who speak your language, and who
            face similar challenges. Other mothers will only see your first name and last initial,
            your baby&apos;s stage, your language and your challenges. They will never see your
            email or phone number.
          </p>
          <div className="rounded-xl bg-secondary-50 border border-secondary-200 p-4 mb-4">
            <h3 className="font-semibold text-warm-gray-800 mb-2">Community guidelines</h3>
            {guidelinesList}
          </div>
          <label htmlFor="about-me-join" className="block text-sm font-semibold text-warm-gray-800 mb-1">
            About me <span className="font-normal text-warm-gray-500">(optional)</span>
          </label>
          <textarea
            id="about-me-join"
            value={aboutDraft}
            onChange={(e) => setAboutDraft(e.target.value)}
            maxLength={MAX_ABOUT_ME}
            rows={2}
            placeholder="e.g. First-time mum, finding the nights hard."
            className="w-full px-3 py-2 rounded-xl border border-warm-gray-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none text-sm"
          />
          <p className="text-xs text-warm-gray-400 mb-4">
            {aboutDraft.length}/{MAX_ABOUT_ME} · Please don&apos;t include phone numbers, emails or
            social media.
          </p>
          {joinError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 mb-4 text-sm text-red-700">
              {joinError}
              {joinError.toLowerCase().includes("onboarding") && (
                <>
                  {" "}
                  <Link href="/onboarding" className="font-semibold underline">
                    Finish onboarding
                  </Link>
                </>
              )}
            </div>
          )}
          <Button onClick={handleJoin} isLoading={joining}>
            I agree, join peer support
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div>
      {header}

      {demo && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Demo mode: showing sample data because the peer service isn&apos;t running locally.
        </div>
      )}

      {notice && (
        <div
          role="status"
          className={`mb-4 flex items-start justify-between gap-3 rounded-xl border p-3 text-sm ${
            notice.kind === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : notice.kind === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-800"
                : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span>{notice.text}</span>
          <button
            onClick={() => setNotice(null)}
            className="font-bold opacity-60 hover:opacity-100"
            aria-label="Dismiss message"
          >
            &times;
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          onClick={() => setActiveTab("connections")}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === "connections"
              ? "bg-primary-500 text-white"
              : "bg-warm-gray-100 text-warm-gray-600 hover:bg-warm-gray-200"
          }`}
        >
          My Connections ({active.length})
          {incoming.length > 0 && (
            <span className="ml-2 rounded-full bg-accent-500 px-2 py-0.5 text-xs text-white">
              {incoming.length} new
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("matches")}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === "matches"
              ? "bg-primary-500 text-white"
              : "bg-warm-gray-100 text-warm-gray-600 hover:bg-warm-gray-200"
          }`}
        >
          Find Peers
        </button>
        <button
          onClick={openEditAbout}
          className="ml-auto text-xs text-primary-600 underline hover:text-primary-700"
        >
          Edit my profile
        </button>
        <button
          onClick={handleLeave}
          className="text-xs text-warm-gray-500 underline hover:text-warm-gray-700"
        >
          Pause peer support
        </button>
      </div>

      {activeTab === "matches" ? (
        <div>
          <Card className="mb-4 bg-secondary-50 border-secondary-200">
            <h2 className="font-semibold text-warm-gray-800 mb-2">Community guidelines</h2>
            {guidelinesList}
          </Card>

          {matches.length === 0 ? (
            <Card>
              <p className="text-sm text-warm-gray-600">
                No new matches right now. More mothers are joining every day, so please check back
                soon.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {matches.map((match) => (
                <Card key={match.peerId}>
                  <div className="text-center">
                    <PeerAvatar
                      name={match.displayName}
                      avatarId={match.avatarId}
                      size="lg"
                      className="mx-auto mb-3"
                    />
                    <button
                      onClick={() => viewMatch(match)}
                      className="font-semibold text-warm-gray-800 hover:text-primary-600 hover:underline"
                    >
                      {match.displayName}
                    </button>
                    <p className="text-xs text-warm-gray-500 mt-1">
                      {STAGE_LABELS[match.babyStage] ?? ""}
                      {LANGUAGE_LABELS[match.language] ? ` · ${LANGUAGE_LABELS[match.language]}` : ""}
                      {countryName(match.countryCode) ? ` · ${countryName(match.countryCode)}` : ""}
                    </p>
                    <div className="flex flex-wrap gap-1 justify-center mt-2">
                      {match.challenges.map((challenge) => (
                        <span
                          key={challenge}
                          className="px-2 py-0.5 bg-warm-gray-100 text-warm-gray-600 text-xs rounded-full"
                        >
                          {challengeLabel(challenge)}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-center gap-1">
                      <span className="text-xs text-warm-gray-500">Match:</span>
                      <span className="text-xs font-bold text-primary-600">{match.matchScore}%</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3 w-full"
                      isLoading={busy === `connect-${match.peerId}`}
                      onClick={() => handleConnect(match)}
                    >
                      Connect
                    </Button>
                    <button
                      onClick={() => viewMatch(match)}
                      className="mt-2 text-xs text-warm-gray-500 underline hover:text-warm-gray-700"
                    >
                      View profile
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: requests and conversations */}
          <Card className="lg:col-span-1" padding="sm">
            {incoming.length > 0 && (
              <div className="border-b border-warm-gray-100 pb-3 mb-3">
                <h2 className="font-semibold text-warm-gray-800 text-sm mb-2">Requests for you</h2>
                {incoming.map((conn) => (
                  <div key={conn.connectionId} className="rounded-xl bg-primary-50 p-3 mb-2">
                    <button
                      onClick={() => viewConnection(conn)}
                      className="font-semibold text-warm-gray-800 text-sm hover:text-primary-600 hover:underline"
                    >
                      {conn.peerName}
                    </button>
                    <p className="text-xs text-warm-gray-500 mb-2">
                      {STAGE_LABELS[conn.peerBabyStage] ?? ""} · wants to connect
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        isLoading={busy === `respond-${conn.connectionId}`}
                        onClick={() => handleRespond(conn, true)}
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy === `respond-${conn.connectionId}`}
                        onClick={() => handleRespond(conn, false)}
                      >
                        Decline
                      </Button>
                      <button
                        onClick={() => viewConnection(conn)}
                        className="text-xs text-primary-600 underline hover:text-primary-700"
                      >
                        View profile
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <h2 className="font-semibold text-warm-gray-800 text-sm mb-2">Messages</h2>
            {active.length === 0 ? (
              <p className="text-xs text-warm-gray-500 mb-2">
                No conversations yet.{" "}
                <button className="text-primary-600 underline" onClick={() => setActiveTab("matches")}>
                  Find peers
                </button>
              </p>
            ) : (
              <div className="divide-y divide-warm-gray-50">
                {active.map((conn) => (
                  <button
                    key={conn.connectionId}
                    onClick={() => {
                      setSelectedId(conn.connectionId);
                      setNotice(null);
                    }}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedId === conn.connectionId ? "bg-primary-50" : "hover:bg-warm-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <PeerAvatar
                        name={conn.peerName}
                        avatarId={conn.peerAvatarId}
                        photoUrl={conn.peerPhotoUrl}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-warm-gray-800 text-sm">{conn.peerName}</p>
                        <p className="text-xs text-warm-gray-500 truncate">
                          {conn.lastMessage ?? "Say hello!"}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {outgoing.length > 0 && (
              <div className="border-t border-warm-gray-100 pt-3 mt-3">
                <h2 className="font-semibold text-warm-gray-800 text-sm mb-2">Waiting for reply</h2>
                {outgoing.map((conn) => (
                  <div key={conn.connectionId} className="flex items-center justify-between py-1">
                    <button
                      onClick={() => viewConnection(conn)}
                      className="text-sm text-warm-gray-700 hover:text-primary-600 hover:underline"
                    >
                      {conn.peerName}
                    </button>
                    <button
                      className="text-xs text-warm-gray-500 underline hover:text-warm-gray-700"
                      disabled={busy === `end-${conn.connectionId}`}
                      onClick={() => handleEnd(conn)}
                    >
                      Cancel
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Right column: the open conversation */}
          <Card className="lg:col-span-2 flex flex-col h-[520px]" padding="sm">
            {!selected || selected.status !== "accepted" ? (
              <div className="flex-1 flex items-center justify-center text-sm text-warm-gray-500 text-center px-6">
                Choose a conversation to start chatting.
              </div>
            ) : (
              <>
                <div className="pb-3 border-b border-warm-gray-100 flex flex-wrap items-center gap-3">
                  <PeerAvatar
                    name={selected.peerName}
                    avatarId={selected.peerAvatarId}
                    photoUrl={selected.peerPhotoUrl}
                    size="sm"
                  />
                  <button
                    onClick={() => viewConnection(selected)}
                    className="font-semibold text-warm-gray-800 hover:text-primary-600 hover:underline"
                    title="View profile"
                  >
                    {selected.peerName}
                  </button>
                  <div className="ml-auto flex gap-1">
                    <Button size="sm" variant="ghost" onClick={openReport}>
                      Report
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      isLoading={busy === `block-${selected.peerId}`}
                      onClick={() => handleBlock(selected)}
                    >
                      Block
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      isLoading={busy === `end-${selected.connectionId}`}
                      onClick={() => handleEnd(selected)}
                    >
                      End
                    </Button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto py-4 space-y-3">
                  {messages.length === 0 && (
                    <p className="text-center text-sm text-warm-gray-500">
                      You&apos;re connected! Say hello to {selected.peerName}.
                    </p>
                  )}
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.isMine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                          msg.isMine
                            ? "bg-primary-500 text-white rounded-br-sm"
                            : "bg-warm-gray-100 text-warm-gray-800 rounded-bl-sm"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                        <p
                          className={`mt-1 text-[10px] ${
                            msg.isMine ? "text-primary-100" : "text-warm-gray-400"
                          }`}
                        >
                          {formatTime(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <div className="border-t border-warm-gray-100 pt-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={draft}
                      maxLength={2000}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2 rounded-xl border border-warm-gray-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none text-sm"
                      aria-label="Peer message input"
                      onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    />
                    <Button size="sm" onClick={handleSend} isLoading={sending} disabled={!draft.trim()}>
                      Send
                    </Button>
                  </div>
                  <p className="mt-2 text-xs text-warm-gray-400">
                    For your safety, please don&apos;t share phone numbers, emails or social media.
                    If you feel unsafe, visit{" "}
                    <Link href="/mother/crisis-support" className="underline">
                      Crisis Support
                    </Link>
                    .
                  </p>
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {/* Profile dialog */}
      {viewing &&
        (() => {
          const { inCommon, sharedChallenges, score } = compareWithMe(viewing, myDetails);
          const conn =
            viewing.source.kind === "connection"
              ? connections.find((c) => c.connectionId === (viewing.source as { conn: PeerConnection }).conn.connectionId) ??
                null
              : null;
          const match = viewing.source.kind === "match" ? viewing.source.match : null;
          const details = [
            STAGE_LABELS[viewing.babyStage],
            LANGUAGE_LABELS[viewing.language],
            countryName(viewing.countryCode),
          ].filter(Boolean);
          const close = () => setViewing(null);

          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="profile-title"
              onClick={close}
            >
              <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-end -mt-2 -mr-2">
                  <button
                    onClick={close}
                    className="text-2xl leading-none text-warm-gray-400 hover:text-warm-gray-700"
                    aria-label="Close profile"
                  >
                    &times;
                  </button>
                </div>
                <div className="text-center">
                  <PeerAvatar
                    name={viewing.name}
                    avatarId={viewing.avatarId}
                    photoUrl={viewing.photoUrl}
                    size="xl"
                    className="mx-auto mb-3"
                  />
                  <h2 id="profile-title" className="font-heading text-xl font-bold text-warm-gray-900">
                    {viewing.name}
                  </h2>
                  {details.length > 0 && (
                    <p className="text-sm text-warm-gray-500 mt-1">{details.join(" · ")}</p>
                  )}
                  {score !== null && (
                    <p className="mt-2 text-sm">
                      <span className="text-warm-gray-500">Match: </span>
                      <span className="font-bold text-primary-600">{score}%</span>
                    </p>
                  )}
                </div>

                {viewing.aboutMe && (
                  <p className="mt-4 text-center text-sm italic text-warm-gray-700">
                    &ldquo;{viewing.aboutMe}&rdquo;
                  </p>
                )}

                {(inCommon.length > 0 || sharedChallenges.length > 0) && (
                  <div className="mt-5 rounded-xl bg-primary-50 p-4">
                    <h3 className="text-sm font-semibold text-warm-gray-800 mb-2">You both</h3>
                    <ul className="space-y-1 text-sm text-warm-gray-700">
                      {inCommon.map((item) => (
                        <li key={item}>&bull; {item}</li>
                      ))}
                      {sharedChallenges.map((c) => (
                        <li key={c}>&bull; {challengeLabel(c)}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {viewing.challenges.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-semibold text-warm-gray-800 mb-2">
                      What she&apos;s going through
                    </h3>
                    <div className="flex flex-wrap gap-1">
                      {viewing.challenges.map((c) => (
                        <span
                          key={c}
                          className={`px-2 py-0.5 text-xs rounded-full ${
                            sharedChallenges.includes(c)
                              ? "bg-primary-100 text-primary-700 font-semibold"
                              : "bg-warm-gray-100 text-warm-gray-600"
                          }`}
                        >
                          {challengeLabel(c)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {match && (
                    <Button
                      isLoading={busy === `connect-${match.peerId}`}
                      onClick={async () => {
                        await handleConnect(match);
                        close();
                      }}
                    >
                      Connect
                    </Button>
                  )}
                  {conn && conn.status === "pending" && conn.direction === "incoming" && (
                    <>
                      <Button
                        isLoading={busy === `respond-${conn.connectionId}`}
                        onClick={async () => {
                          await handleRespond(conn, true);
                          close();
                        }}
                      >
                        Accept
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={busy === `respond-${conn.connectionId}`}
                        onClick={async () => {
                          await handleRespond(conn, false);
                          close();
                        }}
                      >
                        Decline
                      </Button>
                    </>
                  )}
                  {conn && conn.status === "pending" && conn.direction === "outgoing" && (
                    <p className="text-sm text-warm-gray-500">Waiting for her reply.</p>
                  )}
                  {conn && conn.status === "accepted" && (
                    <Button
                      onClick={() => {
                        setActiveTab("connections");
                        setSelectedId(conn.connectionId);
                        close();
                      }}
                    >
                      Open conversation
                    </Button>
                  )}
                </div>
              </Card>
            </div>
          );
        })()}

      {/* Edit "About me" dialog */}
      {editAboutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-about-title"
        >
          <Card className="w-full max-w-md">
            <h2 id="edit-about-title" className="font-heading text-lg font-bold text-warm-gray-900 mb-4">
              My profile
            </h2>

            {/* Photo */}
            {photosEnabled && (
              <div className="mb-5 flex items-center gap-4">
                <PeerAvatar
                  name="Me"
                  avatarId={avatarDraft}
                  photoUrl={myDetails?.photoUrl}
                  size="xl"
                />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-warm-gray-800">Photo (optional)</p>
                  <p className="text-xs text-warm-gray-500 mb-2">
                    Only mothers you&apos;re connected with can see your photo. Everyone else sees
                    your avatar.
                  </p>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handlePhotoChosen(e.target.files?.[0])}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      isLoading={photoBusy}
                      onClick={() => photoInputRef.current?.click()}
                    >
                      {myDetails?.photoUrl ? "Change photo" : "Add photo"}
                    </Button>
                    {myDetails?.photoUrl && (
                      <Button size="sm" variant="ghost" disabled={photoBusy} onClick={handleRemovePhoto}>
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Avatar */}
            <p className="text-sm font-semibold text-warm-gray-800 mb-2">Avatar</p>
            <div className="grid grid-cols-5 gap-2 mb-5" role="radiogroup" aria-label="Choose an avatar">
              <button
                type="button"
                role="radio"
                aria-checked={avatarDraft === null}
                onClick={() => setAvatarDraft(null)}
                className={`rounded-full p-0.5 ${avatarDraft === null ? "ring-2 ring-primary-500" : ""}`}
                title="Initials"
              >
                <PeerAvatar name="Me" size="lg" className="mx-auto" />
              </button>
              {PEER_AVATARS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  role="radio"
                  aria-checked={avatarDraft === a.id}
                  onClick={() => setAvatarDraft(a.id)}
                  className={`rounded-full p-0.5 ${avatarDraft === a.id ? "ring-2 ring-primary-500" : ""}`}
                  title={a.label}
                >
                  <PeerAvatar name={a.label} avatarId={a.id} size="lg" className="mx-auto" />
                </button>
              ))}
            </div>

            {/* About me */}
            <p className="text-sm font-semibold text-warm-gray-800 mb-1">About me</p>
            <p className="text-xs text-warm-gray-500 mb-2">
              A sentence or two that helps other mothers get to know you. Your baby&apos;s stage,
              language, country and challenges come from your onboarding answers.
            </p>
            <textarea
              value={aboutDraft}
              onChange={(e) => setAboutDraft(e.target.value)}
              maxLength={MAX_ABOUT_ME}
              rows={3}
              placeholder="e.g. First-time mum, finding the nights hard."
              className="w-full px-3 py-2 rounded-xl border border-warm-gray-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none text-sm"
              aria-label="About me"
            />
            <p className="text-xs text-warm-gray-400 mb-3">
              {aboutDraft.length}/{MAX_ABOUT_ME} · Please don&apos;t include phone numbers, emails or
              social media.
            </p>
            {editAboutError && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 mb-3 text-sm text-amber-800">
                {editAboutError}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditAboutOpen(false)} disabled={savingAbout}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSaveAbout} isLoading={savingAbout}>
                Save
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Report dialog */}
      {reportOpen && selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-title"
        >
          <Card className="w-full max-w-md">
            <h2 id="report-title" className="font-heading text-lg font-bold text-warm-gray-900 mb-1">
              Report {selected.peerName}
            </h2>
            <p className="text-sm text-warm-gray-500 mb-4">
              Your report is private. {selected.peerName} won&apos;t know who reported her.
            </p>
            <fieldset className="space-y-2 mb-4">
              <legend className="sr-only">Reason</legend>
              {REPORT_REASONS.map((r) => (
                <label key={r.id} className="flex items-center gap-2 text-sm text-warm-gray-700">
                  <input
                    type="radio"
                    name="report-reason"
                    value={r.id}
                    checked={reportReason === r.id}
                    onChange={() => setReportReason(r.id)}
                  />
                  {r.label}
                </label>
              ))}
            </fieldset>
            <textarea
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Anything else you'd like us to know? (optional)"
              className="w-full px-3 py-2 rounded-xl border border-warm-gray-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none text-sm mb-3"
              aria-label="Report details"
            />
            <label className="flex items-center gap-2 text-sm text-warm-gray-700 mb-4">
              <input type="checkbox" checked={alsoBlock} onChange={(e) => setAlsoBlock(e.target.checked)} />
              Also block {selected.peerName}
            </label>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setReportOpen(false)} disabled={reporting}>
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleReport}
                isLoading={reporting}
                disabled={!reportReason}
              >
                Send report
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
