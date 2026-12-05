"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, ClipboardList, MessageCircle, Smile, type LucideIcon } from "lucide-react";
import Card from "@/components/ui/Card";
import MoodIcon from "@/components/mood/MoodIcon";
import PeerAvatar from "@/components/peers/PeerAvatar";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { usePageText } from "@/lib/i18n/usePageText";
import { useAuth } from "@/lib/auth/AuthContext";
import { authFetch } from "@/lib/auth/authFetch";
import { peersApi, type PeerConnection } from "@/lib/peers/api";
import { dashboardText } from "./i18n";

/*
 * Mother dashboard home.
 * Shows only HER real data (latest mood check-ins and peer connections).
 * No sample people: the design pack forbids invented counselors or peers.
 */

interface MoodItem {
  timestamp: string;
  rating: number;
}

const fill = (text: string, n: number) => text.replace("{n}", String(n));

function QuickAction({ href, Icon, title, subtitle, tint }: {
  href: string;
  Icon: LucideIcon;
  title: string;
  subtitle: string;
  tint: string;
}) {
  return (
    <Link href={href}>
      <Card className="h-full hover:border-primary-300 hover:shadow-md transition-all cursor-pointer group">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 ${tint} rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform`}>
            <Icon className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-semibold text-warm-gray-800">{title}</h3>
            <p className="text-sm text-warm-gray-500">{subtitle}</p>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export default function MotherDashboard() {
  const { t } = useLanguage();
  const dt = usePageText(dashboardText);
  const { user } = useAuth();

  const [moods, setMoods] = useState<MoodItem[] | null>(null);
  const [connections, setConnections] = useState<PeerConnection[] | null>(null);

  useEffect(() => {
    if (!user?.userId) return;
    let cancelled = false;

    authFetch("/.netlify/functions/mood?days=7")
      .then((res) => (res.ok ? res.json() : { checkins: [] }))
      .then((data) => !cancelled && setMoods(Array.isArray(data.checkins) ? data.checkins : []))
      .catch(() => !cancelled && setMoods([]));

    // If she hasn't joined peer support yet, this fails and we show the invite instead.
    peersApi
      .connections()
      .then((res) => !cancelled && setConnections(res.connections.filter((c) => c.status === "accepted")))
      .catch(() => !cancelled && setConnections([]));

    return () => {
      cancelled = true;
    };
  }, [user?.userId]);

  // Oldest to newest, left to right, last 7 check-ins.
  const recentMoods = (moods ?? []).slice(0, 7).reverse();
  const latestPeer = connections?.[0];

  return (
    <div>
      {/* Welcome banner with a small decorative botanical sunrise */}
      <div className="mb-8 flex items-center justify-between gap-6 rounded-3xl bg-cream border border-warm-gray-100 px-6 py-5">
        <div>
          <h1 className="font-heading text-3xl font-bold text-warm-gray-900">
            {t.mother.dashboardGreeting}
            {user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-warm-gray-600">{t.mother.dashboardSubtext}</p>
        </div>
        <img
          src="/images/illustrations/dashboard-botanical.svg"
          alt=""
          aria-hidden="true"
          width={150}
          height={100}
          className="hidden sm:block w-36 h-auto shrink-0"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <QuickAction href="/mother/chat" Icon={MessageCircle} title={t.mother.chatTitle} subtitle={t.nav.aiCoach} tint="bg-primary-100 text-primary-800" />
        <QuickAction href="/mother/mood" Icon={Smile} title={t.mother.moodTitle} subtitle={t.nav.mood} tint="bg-sunshine-100 text-sunshine-800" />
        <QuickAction href="/mother/booking" Icon={CalendarDays} title={t.mother.bookingTitle} subtitle={t.nav.bookSession} tint="bg-accent-100 text-accent-800" />
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Her real mood check-ins */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-lg font-bold text-warm-gray-800">{t.mother.moodTitle}</h3>
            <Link href="/mother/mood" className="text-sm text-primary-700 hover:text-primary-800 font-medium">{t.common.viewAll}</Link>
          </div>
          {moods === null ? (
            <p className="text-sm text-warm-gray-500">{dt.loading}</p>
          ) : recentMoods.length === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-warm-gray-600">{dt.moodEmpty}</p>
              <Link href="/mother/mood" className="text-sm font-semibold text-primary-700 hover:text-primary-800 underline">
                {dt.moodCheckIn}
              </Link>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {recentMoods.map((m) => (
                <MoodIcon key={m.timestamp} rating={m.rating} size={30} className="text-brown" />
              ))}
            </div>
          )}
        </Card>

        {/* EPDS reminder */}
        <Card className="border-warm-gray-200 bg-cream">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white border border-warm-gray-200 rounded-xl flex items-center justify-center">
              <ClipboardList className="w-6 h-6 text-brown" strokeWidth={1.8} aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-warm-gray-800">{t.mother.epdsTitle}</h3>
              <p className="text-sm text-warm-gray-600">{t.nav.screening}</p>
            </div>
            <Link href="/mother/epds" className="px-4 py-2 bg-primary-700 text-white rounded-lg text-sm font-semibold hover:bg-primary-800 transition-colors">{t.common.next}</Link>
          </div>
        </Card>

        {/* Her real peer connections */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-lg font-bold text-warm-gray-800">{t.mother.peersTitle}</h3>
            <Link href="/mother/peers" className="text-sm text-primary-700 hover:text-primary-800 font-medium">{t.common.viewAll}</Link>
          </div>
          {connections === null ? (
            <p className="text-sm text-warm-gray-500">{dt.loading}</p>
          ) : !latestPeer ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-warm-gray-600">{dt.peersEmpty}</p>
              <Link href="/mother/peers" className="text-sm font-semibold text-primary-700 hover:text-primary-800 underline">
                {dt.peersJoin}
              </Link>
            </div>
          ) : (
            <Link href="/mother/peers" className="flex items-center gap-4 rounded-xl hover:bg-warm-gray-50 -m-2 p-2">
              <PeerAvatar name={latestPeer.peerName} avatarId={latestPeer.peerAvatarId} photoUrl={latestPeer.peerPhotoUrl} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-warm-gray-800">{latestPeer.peerName}</p>
                <p className="text-sm text-warm-gray-500 truncate">{latestPeer.lastMessage ?? dt.peersSayHello}</p>
              </div>
              <span className="text-xs text-warm-gray-500">{fill(dt.peersConnected, connections.length)}</span>
            </Link>
          )}
        </Card>
      </div>
    </div>
  );
}
