import { useLayoutEffect, useState } from "react";
import type { Locale } from "../engines/types.ts";
import { localeMeta } from "./locales.ts";
import { browserLocaleStorage, readStoredLocale, writeStoredLocale } from "./preference.ts";

export function useLocale(): {
  locale: Locale;
  setLocale: (locale: Locale) => void;
} {
  const [locale, setLocaleState] = useState<Locale>(() => readStoredLocale(browserLocaleStorage()));

  useLayoutEffect(() => {
    document.documentElement.lang = localeMeta[locale].lang;
    document.documentElement.dir = localeMeta[locale].dir;
    writeStoredLocale(browserLocaleStorage(), locale);
  }, [locale]);

  return { locale, setLocale: setLocaleState };
}
