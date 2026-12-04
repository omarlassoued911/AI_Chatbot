import type { KnowledgeEntry } from "../knowledge/schema.ts";
import { searchableEntries } from "../knowledge/search.ts";

/** E5 passage string for one stored record. The prefix is required by the model. */
export function passageText(entry: KnowledgeEntry): string {
  const aliases = [...new Set(entry.aliases.map((alias) => alias.trim()).filter((alias) => alias.length > 0))];
  const extra = aliases.filter((alias) => alias.toLowerCase() !== entry.title.toLowerCase());
  const aliasSentence = extra.length > 0 ? ` Also called ${extra.join(", ")}.` : "";
  return `passage: ${entry.title} (${entry.yearLabel}). ${entry.summary}${aliasSentence}`;
}

export function allPassages(): { id: string; text: string }[] {
  return searchableEntries.map((entry) => ({ id: entry.id, text: passageText(entry) }));
}

/** E5 query string. A prefix already chosen by the caller is left unchanged. */
export function queryText(message: string): string {
  const trimmed = message.trim();
  if (/^(query|passage): /i.test(trimmed)) return trimmed;
  return `query: ${trimmed}`;
}
