"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { Language, Translations } from "./translations";
import { en } from "./en";
import { fr } from "./fr";
import { pcm } from "./pcm";

const translationsMap: Record<Language, Translations> = { en, fr, pcm };

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: en,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  // Remember her language across page loads. Read after mount so the
  // static HTML (always English) and the first render match.
  useEffect(() => {
    const saved = localStorage.getItem("thriving-mama-lang");
    if (saved === "en" || saved === "fr" || saved === "pcm") {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("thriving-mama-lang", lang);
    }
  }, []);

  const t = translationsMap[language];

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
