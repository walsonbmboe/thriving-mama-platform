"use client";

import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { Translations } from "@/lib/i18n/translations";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import {
 CalendarDays,
 ClipboardList,
 HeartHandshake,
 Home as HomeIcon,
 LifeBuoy,
 MessageCircle,
 Smile,
 Sprout,
 Sun,
 Users,
} from "lucide-react";

export default function Home() {
 const { t } = useLanguage();
 const features = getFeatures(t);
 const steps = getSteps(t);

 return (
 <>
 <Navbar />
 <main className="flex-1">
 {/* Hero: words left, photo right (design pack: photo beside the text, never behind it) */}
 <section className="relative overflow-hidden bg-cream">
 <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary-500 via-sunshine-400 to-accent-500" aria-hidden="true" />
 <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
 <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
 <div className="lg:col-span-6 xl:col-span-7 text-center lg:text-left">
 <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-warm-gray-900 leading-tight">
 {t.landing.heroTitle}{" "}
 <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600">
 {t.landing.heroHighlight}
 </span>
 </h1>
 <p className="mt-6 text-lg sm:text-xl text-warm-gray-700 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
 {t.landing.heroDescription}
 </p>
 <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
 <Link href="/register" className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-primary-700 to-primary-800 rounded-xl shadow-lg hover:shadow-xl hover:from-primary-800 hover:to-primary-900 transition-all duration-200">
 {t.landing.ctaPrimary}
 </Link>
 <Link href="/family-portal" className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-primary-700 border-2 border-primary-200 bg-white rounded-xl hover:bg-primary-50 transition-all duration-200">
 {t.landing.ctaSecondary}
 </Link>
 </div>
 <p className="mt-4 text-sm text-warm-gray-600">{t.landing.languageNote}</p>
 </div>
 <div className="lg:col-span-6 xl:col-span-5">
 <div className="relative mx-auto max-w-md lg:max-w-none">
 <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-primary-200 via-secondary-100 to-sunshine-200 rotate-2" aria-hidden="true" />
 <ResponsiveImage
 base="marketing/hero-mother-baby"
 widths={[640, 960, 1280]}
 width={1280}
 height={1600}
 mobile={{ widths: [640, 960] }}
 alt={t.landing.heroImageAlt}
 sizes="(min-width: 1280px) 480px, (min-width: 1024px) 45vw, 100vw"
 priority
 className="relative overflow-hidden rounded-[1.75rem] shadow-xl aspect-[4/3] lg:aspect-[4/5]"
 />
 </div>
 </div>
 </div>
 </div>
 </section>

 {/* Your story: the longer welcome (moved out of the hero so the first screen breathes) */}
 <section className="py-16 sm:py-20 bg-white">
 <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
 <h2 className="font-heading text-3xl sm:text-4xl font-bold text-warm-gray-900 text-center mb-8">
 {t.landing.storyTitle}
 </h2>
 <div className="space-y-5 text-lg">
 <p className="text-warm-gray-700 leading-relaxed">{t.landing.heroBody1}</p>
 <p className="text-warm-gray-700 leading-relaxed">{t.landing.heroBody2}</p>
 <p className="text-warm-gray-700 leading-relaxed">{t.landing.heroBody3}</p>
 <p className="text-warm-gray-800 font-semibold italic">{t.landing.heroBody4}</p>
 <p className="text-warm-gray-900 font-bold text-xl">{t.landing.heroClosing}</p>
 <p className="text-primary-700 italic">{t.landing.heroCta}</p>
 </div>
 </div>
 </section>

 {/* Features Section */}
 <section className="py-20 bg-white">
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="text-center mb-16">
 <h2 className="font-heading text-3xl sm:text-4xl font-bold text-warm-gray-900">
 {t.landing.featuresTitle}
 </h2>
 <p className="mt-4 text-lg text-warm-gray-600 max-w-2xl mx-auto">
 {t.landing.featuresSubtitle}
 </p>
 </div>
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
 {features.map(({ Icon, ...feature }) => (
 <div key={feature.title} className="p-6 rounded-2xl border border-warm-gray-100 hover:border-primary-200 hover:shadow-md transition-all duration-200 group">
 <div className={`w-12 h-12 rounded-xl ${feature.iconBg} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}>
 <Icon className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
 </div>
 <h3 className="font-heading text-lg font-bold text-warm-gray-800 mb-2">{feature.title}</h3>
 <p className="text-warm-gray-600 text-sm leading-relaxed">{feature.description}</p>
 </div>
 ))}
 {/* Family: links to the family portal */}
 <Link href="/family-portal" className="md:col-span-2 lg:col-span-3 p-6 rounded-2xl border border-warm-gray-100 bg-cream hover:border-primary-200 hover:shadow-md transition-all duration-200 group flex items-start gap-4">
 <div className="w-12 h-12 shrink-0 rounded-xl bg-secondary-100 text-secondary-800 flex items-center justify-center group-hover:scale-105 transition-transform">
 <HomeIcon className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
 </div>
 <div>
 <h3 className="font-heading text-lg font-bold text-warm-gray-800 mb-1">{t.familyPortal.title}</h3>
 <p className="text-warm-gray-600 text-sm leading-relaxed">{t.familyPortal.subtitle}</p>
 </div>
 </Link>
 </div>
 </div>
 </section>
 {/* How It Works */}
 <section className="py-20 bg-gradient-to-b from-warm-gray-50 to-white">
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="text-center mb-16">
 <h2 className="font-heading text-3xl sm:text-4xl font-bold text-warm-gray-900">
 {t.landing.howItWorksTitle}
 </h2>
 </div>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
 {steps.map(({ Icon, ...step }, index) => (
 <div key={step.title} className="text-center">
 <div className="relative w-16 h-16 mx-auto mb-4 bg-white border-2 border-primary-200 rounded-full flex items-center justify-center text-primary-700 shadow-sm">
 <Icon className="w-7 h-7" strokeWidth={1.8} aria-hidden="true" />
 <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary-700 text-white text-xs font-bold flex items-center justify-center">
 {index + 1}
 </span>
 </div>
 <h3 className="font-heading text-lg font-bold text-warm-gray-800 mb-2">{step.title}</h3>
 <p className="text-warm-gray-600 text-sm">{step.description}</p>
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* Community: photo left, words right */}
 <section className="py-16 sm:py-20 bg-white">
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
 <ResponsiveImage
 base="marketing/mothers-community"
 widths={[640, 1024, 1536]}
 width={1536}
 height={1024}
 alt={t.landing.communityImageAlt}
 sizes="(min-width: 1024px) 50vw, 100vw"
 className="overflow-hidden rounded-[1.75rem] shadow-lg aspect-[3/2]"
 />
 <div className="text-center lg:text-left">
 <div className="inline-flex w-12 h-12 rounded-xl bg-secondary-100 text-secondary-800 items-center justify-center mb-4">
 <Users className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
 </div>
 <h2 className="font-heading text-3xl sm:text-4xl font-bold text-warm-gray-900">{t.landing.communityTitle}</h2>
 <p className="mt-4 text-lg text-warm-gray-700 leading-relaxed">{t.landing.communityBody}</p>
 <Link href="/register" className="mt-8 inline-flex items-center justify-center px-7 py-3.5 text-base font-semibold text-white bg-primary-700 rounded-xl shadow hover:bg-primary-800 transition-colors">
 {t.landing.communityCta}
 </Link>
 </div>
 </div>
 </div>
 </section>

 {/* Final CTA: words left, pregnancy photo right */}
 <section className="py-16 sm:py-20 bg-cream">
 <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
 <div className="lg:col-span-7 text-center lg:text-left order-2 lg:order-1">
 <h2 className="font-heading text-3xl sm:text-4xl font-bold text-warm-gray-900 mb-5">
 {t.landing.ctaFinalTitle}
 </h2>
 <p className="text-lg text-warm-gray-700 mb-8 max-w-2xl mx-auto lg:mx-0">
 {t.landing.ctaFinalDescription}
 </p>
 <Link href="/register" className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-primary-700 to-primary-800 rounded-xl shadow-lg hover:shadow-xl hover:from-primary-800 hover:to-primary-900 transition-all duration-200">
 {t.landing.ctaFinalButton}
 </Link>
 </div>
 <div className="lg:col-span-5 order-1 lg:order-2">
 <ResponsiveImage
 base="marketing/pregnancy-wellbeing"
 widths={[640, 960, 1280]}
 width={1280}
 height={1600}
 alt={t.landing.ctaImageAlt}
 sizes="(min-width: 1024px) 400px, 100vw"
 className="mx-auto max-w-sm lg:max-w-none overflow-hidden rounded-[1.75rem] shadow-lg aspect-[4/5]"
 />
 </div>
 </div>
 </div>
 </section>
 </main>
 <Footer />
 </>
 );
}

// Design pack: rounded line icons only (coach, mood, screening, peers, counseling, family, crisis).
const getFeatures = (t: Translations) => [
 { Icon: MessageCircle, iconBg: "bg-primary-100 text-primary-800", title: t.features.aiChat, description: t.features.aiChatDesc },
 { Icon: Smile, iconBg: "bg-sunshine-100 text-sunshine-800", title: t.features.moodTracking, description: t.features.moodTrackingDesc },
 { Icon: ClipboardList, iconBg: "bg-accent-100 text-accent-800", title: t.features.epds, description: t.features.epdsDesc },
 { Icon: LifeBuoy, iconBg: "bg-earth-100 text-earth-800", title: t.features.crisis, description: t.features.crisisDesc },
 { Icon: Users, iconBg: "bg-secondary-100 text-secondary-800", title: t.features.peers, description: t.features.peersDesc },
 { Icon: CalendarDays, iconBg: "bg-earth-100 text-earth-800", title: t.features.booking, description: t.features.bookingDesc },
];

// The three steps: create your space, find support, thrive at your own pace.
const getSteps = (t: Translations) => [
 { Icon: Sprout, title: t.features.step1, description: t.features.step1Desc },
 { Icon: HeartHandshake, title: t.features.step2, description: t.features.step2Desc },
 { Icon: Sun, title: t.features.step3, description: t.features.step3Desc },
];
