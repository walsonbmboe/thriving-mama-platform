"use client";

import { useLanguage } from "./LanguageContext";
import type { Language } from "./translations";

/**
 * Picks a page's own text in the current app language.
 * Each page keeps its words next to it, e.g. `mood/i18n.ts`:
 *   const t = usePageText(moodText);
 * Falls back to English if a language is missing.
 */
export function usePageText<T>(texts: { en: T } & Partial<Record<Language, T>>): T {
  const { language } = useLanguage();
  return texts[language] ?? texts.en;
}
