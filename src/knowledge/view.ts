import type { Locale } from "../engines/types.ts";
import { HASSANIYA_GAP } from "../i18n/line.ts";
import { museumField, museumTitle } from "./museum.ts";
import type { KnowledgeEntry } from "./schema.ts";
import { entryTranslations, type EntryCopy } from "./translations.ts";

export type EntryField = "summary" | "historicalContext" | "whyItMatters" | "impact";

export function entryCopy(id: string, locale: Exclude<Locale, "en">): EntryCopy | undefined {
  return entryTranslations[id]?.[locale];
}

export function entryField(entry: KnowledgeEntry, locale: Locale, field: EntryField): string {
  if (locale === "en") return entry[field];
  const museum = museumField(entry.id, locale, field);
  if (typeof museum === "string" && museum.trim().length > 0) return museum;
  const value = entryCopy(entry.id, locale)?.[field];
  if (typeof value === "string" && value.trim().length > 0) return value;
  if (locale === "mey") return `${HASSANIYA_GAP}\n${entry[field]}`;
  return entry[field];
}

export function entryDisplayTitle(entry: KnowledgeEntry, locale: Locale): string {
  if (locale === "en") return entry.title;
  const museum = museumTitle(entry.id, locale);
  if (typeof museum === "string" && museum.trim().length > 0) return museum;
  if (museum === null) return `${HASSANIYA_GAP}\n${entry.title}`;
  return entryCopy(entry.id, locale)?.title ?? entry.title;
}

/** A name safe to place inside a suggested question. Untranslated Hassaniya records are omitted. */
export function nativeSuggestionTitle(entry: KnowledgeEntry, locale: Locale): string | undefined {
  if (locale === "en") return entry.title;
  const museum = museumTitle(entry.id, locale);
  if (typeof museum === "string" && museum.trim().length > 0) return museum;
  const translated = entryCopy(entry.id, locale)?.title;
  if (translated && translated.trim().length > 0) return translated;
  if (locale === "mey") {
    const summary = entryCopy(entry.id, "mey")?.summary;
    return summary && summary.trim().length > 0 ? entry.title : undefined;
  }
  return entry.title;
}
