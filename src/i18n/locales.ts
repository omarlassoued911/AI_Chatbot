import type { Locale } from "../engines/types.ts";

export const localeOrder = ["en", "fr", "ar", "mey"] as const;

export interface LocaleMeta {
  lang: string;
  dir: "ltr" | "rtl";
  nativeName: string;
}

export const localeMeta: Record<Locale, LocaleMeta> = {
  en: { lang: "en", dir: "ltr", nativeName: "English" },
  fr: { lang: "fr", dir: "ltr", nativeName: "Français" },
  ar: { lang: "ar", dir: "rtl", nativeName: "العربية" },
  mey: { lang: "mey", dir: "rtl", nativeName: "الحسانية" },
};

export function localeDirection(locale: Locale): "ltr" | "rtl" {
  return localeMeta[locale].dir;
}

export function localeLanguage(locale: Locale): string {
  return localeMeta[locale].lang;
}

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "en" || value === "fr" || value === "ar" || value === "mey";
}
