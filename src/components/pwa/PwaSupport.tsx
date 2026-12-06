"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePageText } from "@/lib/i18n/usePageText";
import { pwaText } from "./pwaText";
import { flushMoodOutbox } from "@/lib/mood/outbox";

/*
 * 1. Registers the service worker (production only, so local dev isn't cached).
 * 2. Shows a slim banner while offline, with a link to crisis help.
 * 3. Sends any mood check-ins saved offline as soon as the connection returns.
 */
export default function PwaSupport() {
  const t = usePageText(pwaText);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => console.error("Service worker failed:", err));
    }

    const update = () => {
      const isOffline = !navigator.onLine;
      setOffline(isOffline);
      if (!isOffline) flushMoodOutbox().catch(() => {});
    };
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;
  return (
    <div role="status" className="sticky top-0 z-[60] bg-warm-gray-800 text-white text-sm px-4 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
      <span>{t.bannerOffline}</span>
      <Link href="/crisis" className="font-semibold underline">
        {t.bannerHelp}
      </Link>
    </div>
  );
}
