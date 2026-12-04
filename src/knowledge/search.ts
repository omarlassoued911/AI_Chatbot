import { hasPhrase, normalizeMessage } from "../engines/text.ts";
import { knowledgeEntries } from "./entries.ts";
import { museumKnowledgeEntries } from "./museum.ts";
import type { KnowledgeEntry, ScoredEntry } from "./schema.ts";

export const RELEVANCE_THRESHOLD = 6;
export const MAX_RESULTS = 3;

const questionWords = new Set([
  "what",
  "whats",
  "is",
  "the",
  "a",
  "an",
  "of",
  "and",
  "or",
  "to",
  "in",
  "on",
  "for",
  "with",
  "how",
  "did",
  "does",
  "do",
  "who",
  "when",
  "where",
  "why",
  "are",
  "was",
  "were",
  "from",
  "about",
  "that",
  "this",
  "into",
  "its",
  "it",
  "by",
  "as",
  "at",
  "be",
  "can",
  "could",
  "would",
  "should",
  "tell",
  "me",
  "more",
  "please",
  "changed",
  "change",
  "proposed",
  "propose",
  "already",
  "proven",
  "solution",
  "help",
  "difference",
  "différence",
  "between",
  "versus",
  "vs",
  "compare",
  "comparer",
  "which",
  "than",
  "entre",
  "quelle",
  "quoi",
  "comment",
  "dans",
  "avec",
  "pour",
  "les",
  "des",
  "une",
  "est",
  "que",
  "qui",
  "par",
  "sur",
  "cette",
  "cet",
  "ces",
  "pas",
  "sont",
  "fait",
  "aide",
  "quel",
  "quels",
  "quelles",
  "pourquoi",
  "الفرق",
  "قارن",
  "بين",
]);

export const searchableEntries: readonly KnowledgeEntry[] = [...knowledgeEntries, ...museumKnowledgeEntries];

const entriesById = new Map(searchableEntries.map((entry) => [entry.id, entry]));

export function getKnowledgeEntry(id: string): KnowledgeEntry | undefined {
  return entriesById.get(id);
}

export function searchKnowledge(query: string, limit = MAX_RESULTS): ScoredEntry[] {
  const normalized = normalizeMessage(query);
  if (!normalized) return [];
  const tokens = normalized.split(" ").filter((token) => token.length >= 4 && !questionWords.has(token));
  const blobs = searchableEntries.map((entry) => entryBlob(entry));
  const unknown = tokens.filter((token) => !blobs.some((blob) => mentions(blob, token)));
  return searchableEntries
    .map((entry) => scoreEntry(normalized, entry))
    .filter((item) => item.score >= RELEVANCE_THRESHOLD)
    .filter((item) => item.multiword || item.named || unknown.length === 0)
    .sort(
      (left, right) =>
        right.score - left.score || left.entry.id.localeCompare(right.entry.id),
    )
    .slice(0, limit);
}

function mentions(normalized: string, phrase: string): boolean {
  if (!phrase) return false;
  if (hasPhrase(normalized, phrase)) return true;
  return normalized.split(" ").some((token) => {
    const stem = token.replace(/'s$/, "");
    return token === phrase || stem === phrase || token.endsWith(`'${phrase}`);
  });
}

function entryBlob(entry: KnowledgeEntry): string {
  return normalizeMessage([entry.title, String(entry.year), ...entry.aliases].join(" "));
}

function scoreEntry(normalized: string, entry: KnowledgeEntry): ScoredEntry & { multiword: boolean; named: boolean } {
  let score = 0;
  let multiword = false;
  const title = normalizeMessage(entry.title);
  const named = [entry.title, ...(entry.namePhrases ?? [])].some((phrase) =>
    normalizeMessage(phrase)
      .split(" ")
      .some((word) => word.length >= 4 && !questionWords.has(word) && mentions(normalized, word)),
  );
  if (mentions(normalized, title)) {
    score += 8;
    if (title.includes(" ")) multiword = true;
  }
  const seen = new Set<string>(title ? [title] : []);
  for (const alias of entry.aliases) {
    const phrase = normalizeMessage(alias);
    if (!phrase || seen.has(phrase) || !mentions(normalized, phrase)) continue;
    seen.add(phrase);
    if (phrase.includes(" ")) {
      score += 8;
      multiword = true;
    } else {
      score += 6;
    }
  }
  if (mentions(normalized, String(entry.year))) score += 6;
  return { entry, score, multiword, named };
}

function mentionedNames(normalized: string, entry: KnowledgeEntry): string[] {
  const phrases = [entry.title, ...(entry.namePhrases ?? []), ...entry.aliases];
  return phrases
    .map((phrase) => normalizeMessage(phrase))
    .filter((phrase) => phrase.length >= 4 && mentions(normalized, phrase));
}

/** Records the question names, keeping the longest matching name when titles overlap. */
export function namedEntries(message: string, limit = 2): KnowledgeEntry[] {
  const normalized = normalizeMessage(message);
  if (!normalized) return [];
  const ranked = searchableEntries
    .map((entry) => {
      const phrase = mentionedNames(normalized, entry).sort((left, right) => right.length - left.length)[0] ?? "";
      return { entry, phrase, scored: scoreEntry(normalized, entry) };
    })
    .filter((item) => item.phrase.length > 0 && item.scored.score >= RELEVANCE_THRESHOLD)
    .sort(
      (left, right) =>
        right.phrase.length - left.phrase.length ||
        right.scored.score - left.scored.score ||
        left.entry.id.localeCompare(right.entry.id),
    );
  const selected: typeof ranked = [];
  for (const candidate of ranked) {
    const overlaps = selected.some(
      (item) => item.phrase.includes(candidate.phrase) || candidate.phrase.includes(item.phrase),
    );
    if (overlaps) continue;
    selected.push(candidate);
    if (selected.length >= limit) break;
  }
  return selected.map((item) => item.entry);
}

export function suggestEntryTitles(limit = 4): string[] {
  return knowledgeEntries.slice(0, limit).map((entry) => entry.title);
}
