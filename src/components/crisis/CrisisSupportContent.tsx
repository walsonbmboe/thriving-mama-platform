"use client";

import { useState } from "react";
import Link from "next/link";
import HotlineList from "@/components/crisis/HotlineList";
import { useProfile } from "@/lib/auth/useProfile";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { COUNTRIES } from "@/app/onboarding/types";
import { Phone } from "lucide-react";

/*
 * The crisis help screen. Used by:
 *  - /mother/crisis-support  (logged in: her country comes from her profile)
 *  - /crisis                 (public: anyone can open it from the footer)
 * The hotline list works without a login.
 */
export default function CrisisSupportContent({ variant }: { variant: "mother" | "public" }) {
  const { t } = useLanguage();
  const { profile, loading } = useProfile();
  // She can always pick (or change) her country here, e.g. if she arrived
  // from onboarding before choosing one.
  const [chosenCountry, setChosenCountry] = useState<string | null>(null);
  const countryCode = chosenCountry ?? profile?.countryCode ?? null;
  const waitingForProfile = variant === "mother" && loading && !chosenCountry;

  return (
    <div className="min-h-[70vh] flex flex-col items-center px-4 py-12">
      <div className="max-w-3xl w-full">
        <div className="text-center">
          {/* Simple functional icon only (design pack: no faces, emoji or animation here) */}
          <div className="w-16 h-16 mx-auto mb-6 bg-accent-50 border border-accent-200 rounded-full flex items-center justify-center">
            <Phone className="w-7 h-7 text-accent-700" aria-hidden="true" strokeWidth={1.8} />
          </div>
          <h1 className="font-heading text-3xl font-bold text-warm-gray-900 mb-4">{t.crisis.title}</h1>
          <p className="text-warm-gray-600 mb-6 leading-relaxed max-w-lg mx-auto">{t.crisis.intro}</p>
        </div>

        {/* Country picker */}
        <div className="mb-6 flex flex-col sm:flex-row items-center justify-center gap-2">
          <label htmlFor="crisis-country" className="text-sm font-medium text-warm-gray-700">
            {t.crisis.countryQuestion}
          </label>
          <select
            id="crisis-country"
            value={countryCode ?? ""}
            onChange={(e) => setChosenCountry(e.target.value || null)}
            className="px-4 py-2 rounded-xl border border-warm-gray-200 bg-white text-warm-gray-800 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none"
          >
            <option value="">{t.crisis.chooseCountry}</option>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {t.crisis.countries[c.code] ?? c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Hotlines for her country (international numbers until she picks one) */}
        <div className="mb-10">
          {waitingForProfile ? (
            <p className="text-center text-sm text-warm-gray-500">{t.crisis.findingSupport}</p>
          ) : (
            <HotlineList countryCode={countryCode ?? undefined} />
          )}
        </div>

        {/* Next steps */}
        <div className="space-y-4 max-w-lg mx-auto">
          {variant === "mother" ? (
            <>
              <Link
                href="/mother/chat"
                className="block w-full px-8 py-4 bg-gradient-to-r from-primary-700 to-primary-800 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 text-center focus:outline-none focus:ring-4 focus:ring-primary-200"
              >
                {t.crisis.talkToCoach}
              </Link>
              {profile && !profile.isOnboardingComplete && (
                <Link
                  href="/onboarding"
                  className="block text-center text-sm text-warm-gray-500 hover:text-warm-gray-700 transition-colors py-2 focus:outline-none focus:ring-2 focus:ring-primary-100 rounded-lg"
                >
                  {t.crisis.continueSetup}
                </Link>
              )}
            </>
          ) : (
            <div className="rounded-2xl bg-white border border-warm-gray-100 p-5 text-center shadow-sm">
              <p className="text-sm text-warm-gray-600 mb-4">{t.crisis.publicAccountNote}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/register"
                  className="px-6 py-3 bg-gradient-to-r from-primary-700 to-primary-800 text-white font-semibold rounded-xl shadow hover:shadow-lg transition-all"
                >
                  {t.crisis.createAccount}
                </Link>
                <Link
                  href="/login"
                  className="px-6 py-3 border border-primary-300 text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-colors"
                >
                  {t.crisis.logIn}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
