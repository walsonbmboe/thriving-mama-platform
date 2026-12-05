"use client";

import Image from "next/image";
import { StepProps } from "../types";
import { useOnboardingText } from "../i18n";
import ResponsiveImage from "@/components/ui/ResponsiveImage";

export default function Step0({ onNext }: StepProps) {
 const t = useOnboardingText().step0;

 return (
 <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 relative">
 {/* Background decorations */}
 <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
 <div className="absolute top-10 left-10 w-64 h-64 bg-primary-100 rounded-full blur-3xl opacity-60" />
 <div className="absolute bottom-20 right-10 w-80 h-80 bg-secondary-100 rounded-full blur-3xl opacity-50" />
 <div className="absolute top-40 right-20 w-48 h-48 bg-sunshine-100 rounded-full blur-3xl opacity-40" />
 <div className="absolute bottom-10 left-20 w-32 h-32 bg-earth-100 rounded-full blur-2xl opacity-50" />
 </div>

 {/* Logo, then a small self-compassion illustration above the message */}
 <Image src="/logo.jpeg" alt="ThrivingMama" width={48} height={48} className="w-12 h-12 mb-4 rounded-full object-cover shadow border-2 border-white" />
 <ResponsiveImage
 base="illustrations/onboarding-welcome"
 widths={[320, 640]}
 width={640}
 height={640}
 alt={t.illustrationAlt}
 sizes="(min-width: 640px) 224px, 176px"
 priority
 className="mb-6 w-44 h-44 sm:w-56 sm:h-56 overflow-hidden rounded-full shadow-md"
 />

 {/* Welcome heading */}
 <h1 className="font-heading text-3xl sm:text-4xl font-bold text-warm-gray-900 text-center mb-3">
 {t.title}
 </h1>

 {/* Warm message */}
 <div className="max-w-lg text-center mb-10">
 <p className="text-warm-gray-600 leading-relaxed mb-3">{t.body}</p>
 <p className="text-warm-gray-500 text-sm italic">{t.safeSpace}</p>
 </div>

 {/* Cards */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
 {/* Card 1: Mama */}
 <button
 onClick={onNext}
 className="group relative p-8 rounded-3xl border-2 border-primary-100 bg-gradient-to-br from-white to-primary-50 hover:border-primary-300 hover:shadow-xl hover:shadow-primary-100/50 transition-all duration-300 text-left focus:outline-none focus:ring-4 focus:ring-primary-100"
 aria-label={t.mamaTitle}
 >
 <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">🤱</div>
 <h2 className="font-heading text-xl font-bold text-warm-gray-900 mb-2">{t.mamaTitle}</h2>
 <p className="text-sm text-warm-gray-500">{t.mamaDesc}</p>
 <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
 <svg className="w-4 h-4 text-primary-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
 </div>
 </button>

 {/* Card 2: Supporter */}
 <button
 onClick={() => { window.location.href = "/family-portal"; }}
 className="group relative p-8 rounded-3xl border-2 border-secondary-100 bg-gradient-to-br from-white to-secondary-50 hover:border-secondary-300 hover:shadow-xl hover:shadow-secondary-100/50 transition-all duration-300 text-left focus:outline-none focus:ring-4 focus:ring-secondary-100"
 aria-label={t.supporterTitle}
 >
 <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">🤝</div>
 <h2 className="font-heading text-xl font-bold text-warm-gray-900 mb-2">{t.supporterTitle}</h2>
 <p className="text-sm text-warm-gray-500">{t.supporterDesc}</p>
 <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-secondary-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
 <svg className="w-4 h-4 text-secondary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
 </div>
 </button>
 </div>
 </div>
 );
}
