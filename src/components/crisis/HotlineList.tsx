"use client";

import { useEffect, useState } from "react";
import type { Hotline, HotlineType } from "@/types/hotlines";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface HotlineListProps {
  countryCode?: string;
  introMessage?: string;
}

interface HotlinesResponse {
  countryCode: string;
  countryName: string;
  hotlines: Hotline[];
}

// Ordering weight: emergency first, counselor always last.
const TYPE_ORDER: Record<HotlineType, number> = {
  emergency: 0,
  maternal: 1,
  psychiatric: 2,
  counselor: 3,
};

function badgeClasses(type: HotlineType): string {
  switch (type) {
    case "emergency":
      return "bg-red-100 text-red-800";
    case "maternal":
      return "bg-primary-100 text-primary-800";
    case "psychiatric":
      return "bg-accent-100 text-accent-800";
    case "counselor":
      return "bg-white text-accent-800 border border-accent-200";
    default:
      return "bg-warm-gray-100 text-warm-gray-700";
  }
}

function isRenderable(h: Hotline): boolean {
  return Boolean(h.number || h.website || h.bookingUrl);
}

function sortHotlines(hotlines: Hotline[]): Hotline[] {
  return [...hotlines].sort(
    (a, b) => TYPE_ORDER[a.type] - TYPE_ORDER[b.type]
  );
}

function whatsappHref(rawNumber: string): string {
  const cleaned = rawNumber.replace(/[\s+]/g, "");
  return `https://wa.me/${cleaned}`;
}

// Static, no animation (design pack: no animations on crisis screens).
function LoadingState({ text }: { text: string }) {
  return (
    <p className="rounded-2xl border border-warm-gray-200 bg-white p-5 text-sm text-warm-gray-600" role="status">
      {text}
    </p>
  );
}

function HotlineCard({ hotline }: { hotline: Hotline }) {
  const { t } = useLanguage();
  const TYPE_LABELS: Record<HotlineType, string> = {
    emergency: t.crisis.typeEmergency,
    maternal: t.crisis.typeMaternal,
    psychiatric: t.crisis.typePsychiatric,
    counselor: t.crisis.typeCounselor,
  };
  const isCounselor = hotline.type === "counselor";
  const isEmergency = hotline.type === "emergency";

  // Design pack (crisis): calm off-white and muted green; red only for emergency lines.
  const containerClasses = isCounselor
    ? "sm:col-span-2 rounded-2xl border border-accent-200 bg-accent-50 p-6 shadow-sm"
    : isEmergency
    ? "rounded-2xl border-2 border-red-200 bg-red-50 p-5 shadow-sm"
    : "rounded-2xl border border-warm-gray-200 bg-white p-5 shadow-sm";

  const nameClasses = "font-semibold text-warm-gray-900";

  const numberClasses = isEmergency
    ? "text-lg font-bold text-red-700"
    : isCounselor
    ? "text-lg font-bold text-accent-800"
    : "text-lg font-bold text-primary-700";

  const availableClasses = "text-sm text-warm-gray-600";

  return (
    <div className={containerClasses}>
      <div className="flex items-start justify-between gap-3">
        <p className={nameClasses}>{hotline.name}</p>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClasses(
            hotline.type
          )}`}
        >
          {TYPE_LABELS[hotline.type]}
        </span>
      </div>

      {hotline.number && (
        <a
          href={`tel:${hotline.number}`}
          className={`mt-2 inline-block ${numberClasses}`}
        >
          {hotline.number}
        </a>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-3">
        {hotline.whatsapp && hotline.number && (
          <a
            href={whatsappHref(hotline.number)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-accent-700 underline hover:text-accent-800"
          >
            WhatsApp
          </a>
        )}

        {hotline.website && (
          <a
            href={hotline.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-primary-700 underline hover:text-primary-800"
          >
            {t.crisis.visitWebsite}
          </a>
        )}
      </div>

      {hotline.bookingUrl && (
        <a
          href={hotline.bookingUrl}
          className="mt-4 inline-block rounded-xl bg-accent-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-800"
        >
          {t.crisis.bookCounselor}
        </a>
      )}

      <p className={`mt-3 ${availableClasses}`}>{hotline.available}</p>
    </div>
  );
}

export default function HotlineList({
  countryCode,
  introMessage,
}: HotlineListProps) {
  const { t } = useLanguage();
  const [hotlines, setHotlines] = useState<Hotline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const code = countryCode || "XX";

    async function load() {
      setLoading(true);
      setError(false);
      try {
        const res = await fetch(
          `/.netlify/functions/hotlines?countryCode=${encodeURIComponent(code)}`
        );
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        const data: HotlinesResponse = await res.json();
        if (!cancelled) {
          setHotlines(data.hotlines || []);
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [countryCode]);

  const visible = sortHotlines(hotlines).filter(isRenderable);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <h2 className="font-heading text-2xl font-bold text-warm-gray-900">
        {t.crisis.hotlinesHeading}
      </h2>

      {introMessage && (
        <p className="mt-2 text-warm-gray-600 leading-relaxed">
          {introMessage}
        </p>
      )}

      <div className="mt-6">
        {loading ? (
          <LoadingState text={t.crisis.findingSupport} />
        ) : error ? (
          <p className="rounded-2xl border border-warm-gray-200 bg-white p-5 text-warm-gray-800" role="alert">
            {t.crisis.hotlinesError}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {visible.map((hotline, index) => (
              <HotlineCard key={`${hotline.name}-${index}`} hotline={hotline} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
