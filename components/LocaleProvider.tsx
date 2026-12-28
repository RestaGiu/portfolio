"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { contentByLocale, defaultLocale, locales, type Locale } from "@/content/i18n";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  content: (typeof contentByLocale)[Locale];
};
const LocaleContext = createContext<LocaleContextValue | null>(null);
const storageKey = "resta-giuliano-locale";

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved && locales.includes(saved as Locale)) setLocaleState(saved as Locale);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    // The script in app/layout.tsx hides the page until the saved language is on screen.
    if (root.dataset.localePending === locale) delete root.dataset.localePending;
    document.documentElement.lang = locale === "pt" ? "pt-BR" : locale;
  }, [locale]);

  // Saved only on choice, so the default never overwrites a language saved earlier.
  const setLocale = useCallback((next: Locale) => {
    window.localStorage.setItem(storageKey, next);
    setLocaleState(next);
  }, []);

  const value = useMemo(() => ({ locale, setLocale, content: contentByLocale[locale] }), [locale, setLocale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used within LocaleProvider");
  return context;
}
