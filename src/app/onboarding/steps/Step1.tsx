"use client";

import { useState } from "react";
import { StepProps, WellbeingStatus } from "../types";
import { useOnboardingText } from "../i18n";
import { Cloud, Leaf, LifeBuoy, type LucideIcon } from "lucide-react";

export default function Step1({ state, onNext, updateState }: StepProps) {
 const [isPlaying, setIsPlaying] = useState(false);
 const t = useOnboardingText().step1;

 const handleSelect = (status: WellbeingStatus) => {
 updateState({ initialWellbeingStatus: status });
 if (status === "crisis") {
 window.location.href = "/mother/crisis-support";
 } else {
 onNext();
 }
 };

 const toggleAudio = () => {
 // Placeholder for Sharon audio playback
 setIsPlaying(!isPlaying);
 };

 // Neutral line icons (design pack: no emotional imagery on sensitive questions).
 const cards: { status: WellbeingStatus; Icon: LucideIcon; title: string; desc: string; danger?: boolean }[] = [
 { status: "okay", Icon: Leaf, title: t.okayTitle, desc: t.okayDesc },
 { status: "struggling", Icon: Cloud, title: t.strugglingTitle, desc: t.strugglingDesc },
 { status: "crisis", Icon: LifeBuoy, title: t.crisisTitle, desc: t.crisisDesc, danger: true },
 ];

 return (
 <div className="flex flex-col items-center px-4 max-w-2xl mx-auto">
 {/* Welcome greeting */}
 <div className="text-center mb-10">
 <div className="mb-6">
 <button
 onClick={toggleAudio}
 className="inline-flex items-center gap-3 px-5 py-3 rounded-full bg-primary-50 border border-primary-100 hover:bg-primary-100 transition-colors focus:outline-none focus:ring-4 focus:ring-primary-100"
 aria-label={isPlaying ? t.pauseAria : t.playAria}
 >
 <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center">
 {isPlaying ? (
 <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
 ) : (
 <svg className="w-5 h-5 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
 )}
 </div>
 <span className="text-sm font-medium text-primary-700">
 {isPlaying ? t.playing : t.hearSharon}
 </span>
 </button>
 </div>

 <h1 className="font-heading text-3xl sm:text-4xl font-bold text-warm-gray-900 mb-3">{t.title}</h1>
 <p className="text-xl text-warm-gray-700 font-medium mb-2">{t.subtitle}</p>
 <p className="text-warm-gray-500">{t.body}</p>
 </div>

 {/* Triage question */}
 <div className="w-full">
 <p className="text-center text-warm-gray-700 font-medium mb-6">{t.question}</p>

 <div className="grid grid-cols-1 gap-4">
 {cards.map((card) => {
 const selected = state.initialWellbeingStatus === card.status;
 const colours = card.danger
 ? `focus:ring-red-100 ${selected ? "border-red-400 bg-red-50" : "border-warm-gray-100 bg-white hover:border-red-200 hover:shadow-md"}`
 : `focus:ring-primary-100 ${selected ? "border-primary-400 bg-primary-50" : "border-warm-gray-100 bg-white hover:border-primary-200 hover:shadow-md"}`;
 return (
 <button
 key={card.status}
 onClick={() => handleSelect(card.status)}
 className={`group p-6 rounded-3xl border-2 text-left transition-all duration-200 focus:outline-none focus:ring-4 ${colours}`}
 aria-label={card.title}
 >
 <div className="flex items-center gap-4">
 <span className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center ${card.danger ? "bg-red-50 text-red-700" : "bg-cream text-brown"}`}>
 <card.Icon className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
 </span>
 <div>
 <h3 className="font-semibold text-warm-gray-900">{card.title}</h3>
 <p className="text-sm text-warm-gray-500 mt-0.5">{card.desc}</p>
 </div>
 </div>
 </button>
 );
 })}
 </div>
 </div>
 </div>
 );
}
