"use client";

import { useState } from "react";
import Link from "next/link";
import HotlineList from "@/components/crisis/HotlineList";
import { useProfile } from "@/lib/auth/useProfile";
import { COUNTRIES } from "@/app/onboarding/types";

export default function CrisisSupportPage() {
 const { profile, loading } = useProfile();
 // She may arrive here from onboarding before she has told us her country,
 // so she can always pick (or change) it here.
 const [chosenCountry, setChosenCountry] = useState<string | null>(null);
 const countryCode = chosenCountry ?? profile?.countryCode ?? null;

 return (
 <div className="min-h-screen bg-gradient-to-b from-red-50 to-warm-gray-50 flex flex-col items-center px-4 py-12">
 <div className="max-w-3xl w-full">
 {/* Header */}
 <div className="text-center">
 <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
 <span className="text-4xl" aria-hidden="true">🩷</span>
 </div>

 <h1 className="font-heading text-3xl font-bold text-warm-gray-900 mb-4">
 We&apos;re here for you right now.
 </h1>
 <p className="text-warm-gray-600 mb-6 leading-relaxed max-w-lg mx-auto">
 You are not alone. If you or your baby are in immediate danger, please call your local
 emergency number now, or reach out to one of the services below.
 </p>
 </div>

 {/* Country picker */}
 <div className="mb-6 flex flex-col sm:flex-row items-center justify-center gap-2">
 <label htmlFor="crisis-country" className="text-sm font-medium text-warm-gray-700">
 Which country are you in?
 </label>
 <select
 id="crisis-country"
 value={countryCode ?? ""}
 onChange={(e) => setChosenCountry(e.target.value || null)}
 className="px-4 py-2 rounded-xl border border-warm-gray-200 bg-white text-warm-gray-800 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none"
 >
 <option value="">Choose your country</option>
 {COUNTRIES.map((c) => (
 <option key={c.code} value={c.code}>
 {c.name}
 </option>
 ))}
 </select>
 </div>

 {/* Hotlines for her country (international numbers until she picks one) */}
 <div className="mb-10">
 {loading && !chosenCountry ? (
 <p className="text-center text-sm text-warm-gray-500">Finding support near you...</p>
 ) : (
 <HotlineList countryCode={countryCode ?? undefined} />
 )}
 </div>

 {/* Actions */}
 <div className="space-y-4 max-w-lg mx-auto">
 <Link
 href="/mother/chat"
 className="block w-full px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 text-center focus:outline-none focus:ring-4 focus:ring-primary-200"
 >
 Talk to someone now
 </Link>

 {!profile?.isOnboardingComplete && (
 <Link
 href="/onboarding"
 className="block text-center text-sm text-warm-gray-500 hover:text-warm-gray-700 transition-colors py-2 focus:outline-none focus:ring-2 focus:ring-primary-100 rounded-lg"
 >
 I want to keep setting up my account
 </Link>
 )}
 </div>
 </div>
 </div>
 );
}
