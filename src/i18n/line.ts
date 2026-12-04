import type { Locale } from "../engines/types.ts";

/** Shown when a Hassaniya string has not been written. It is not Modern Standard Arabic. */
export const HASSANIYA_GAP =
  "هذا الجزء ما تراجعش بالحسانية. الكلام اللي تحت بالإنجليزية، وما هو فصحى.";

export function line(
  locale: Locale,
  en: string,
  fr: string,
  ar: string,
  mey: string | undefined,
): string {
  if (locale === "fr") return fr;
  if (locale === "ar") return ar;
  if (locale === "mey") {
    if (mey && mey.trim().length > 0) return mey;
    return `${HASSANIYA_GAP}\n${en}`;
  }
  return en;
}

export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = values[key];
    return value === undefined ? "" : String(value);
  });
}
