import type { Locale } from "../engines/types.ts";
import { isLocale } from "./locales.ts";

export const LOCALE_STORAGE_KEY = "evolve.locale";

export interface LocaleStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function parseStoredLocale(raw: string | null): Locale {
  return isLocale(raw) ? raw : "en";
}

export function readStoredLocale(storage: LocaleStorage | null): Locale {
  if (!storage) return "en";
  try {
    return parseStoredLocale(storage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return "en";
  }
}

export function writeStoredLocale(storage: LocaleStorage | null, locale: Locale): void {
  if (!storage) return;
  try {
    storage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // A blocked store keeps the choice for this visit only.
  }
}

export function browserLocaleStorage(): LocaleStorage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}
