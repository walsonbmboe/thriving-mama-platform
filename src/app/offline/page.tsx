"use client";

import Link from "next/link";
import { WifiOff } from "lucide-react";
import { usePageText } from "@/lib/i18n/usePageText";
import { pwaText } from "@/components/pwa/pwaText";

/* Shown by the service worker when a page isn't saved on the phone and there is no connection. */
export default function OfflinePage() {
  const t = usePageText(pwaText);
  return (
    <main className="flex-1 flex items-center justify-center bg-cream px-4 py-16">
      <div className="max-w-md text-center">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-white border border-warm-gray-200 flex items-center justify-center">
          <WifiOff className="w-7 h-7 text-brown" strokeWidth={1.8} aria-hidden="true" />
        </div>
        <h1 className="font-heading text-3xl font-bold text-warm-gray-900 mb-3">{t.offlineTitle}</h1>
        <p className="text-warm-gray-700 mb-3">{t.offlineBody}</p>
        <p className="text-warm-gray-900 font-semibold mb-8">{t.offlineEmergency}</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/crisis"
            className="px-6 py-3 rounded-xl bg-red-700 text-white font-semibold hover:bg-red-800 transition-colors"
          >
            {t.openCrisis}
          </Link>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 rounded-xl border-2 border-primary-700 text-primary-700 font-semibold hover:bg-primary-50 transition-colors"
          >
            {t.tryAgain}
          </button>
        </div>
      </div>
    </main>
  );
}
