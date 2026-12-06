"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Locale = "fr" | "en";

interface I18nContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: (fr: string, en: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "fr",
  setLocale: () => {},
  toggleLocale: () => {},
  t: (fr) => fr,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("fr");

  useEffect(() => {
    const saved = window.localStorage.getItem("bcs_locale");
    if (saved === "fr" || saved === "en") {
      setLocaleState(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const setLocale = (loc: Locale) => {
    setLocaleState(loc);
    window.localStorage.setItem("bcs_locale", loc);
    document.documentElement.lang = loc;
  };

  const toggleLocale = () => setLocale(locale === "fr" ? "en" : "fr");
  const t = (fr: string, en: string) => (locale === "fr" ? fr : en);

  return (
    <I18nContext.Provider value={{ locale, setLocale, toggleLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
