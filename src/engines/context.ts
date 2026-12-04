import { getKnowledgeEntry, searchKnowledge } from "../knowledge/search.ts";
import type { KnowledgeEntry } from "../knowledge/schema.ts";
import { boundedRecent, hasPhrase, normalizeMessage } from "./text.ts";
import type { ConversationTurn } from "./types.ts";

const carryPhrases = [
  "tell me more",
  "go on",
  "what else",
  "and then",
  "elaborate",
  "continue",
  "why",
  "more",
  "example",
  "that",
  "this",
  "it",
  "dis m en plus",
  "continuez",
  "pourquoi",
  "exemple",
  "cela",
  "المزيد",
  "أكمل",
  "اكمل",
  "زيد",
  "كمل",
  "لماذا",
  "مثال",
  "ذلك",
  "هذا",
];

export function isCarryForward(message: string): boolean {
  const normalized = normalizeMessage(message);
  return carryPhrases.some((phrase) => hasPhrase(normalized, phrase));
}

export function asksForExample(message: string): boolean {
  const normalized = normalizeMessage(message);
  return hasPhrase(normalized, "example") || hasPhrase(normalized, "exemple") || normalized.includes("مثال");
}

export function previousEntry(messages: readonly ConversationTurn[]): KnowledgeEntry | undefined {
  const recent = boundedRecent(messages);
  for (let index = recent.length - 1; index >= 0; index -= 1) {
    const id = recent[index]?.knowledgeEntryIds?.[0];
    const cited = id ? getKnowledgeEntry(id) : undefined;
    if (cited) return cited;
  }
  for (let index = recent.length - 1; index >= 0; index -= 1) {
    const turn = recent[index];
    if (!turn || turn.role !== "user") continue;
    const hit = searchKnowledge(turn.text, 1)[0];
    if (hit) return hit.entry;
  }
  return undefined;
}

export function namesDistinctEntry(message: string, previous?: KnowledgeEntry): boolean {
  const hit = searchKnowledge(message, 1)[0];
  if (!hit) return false;
  return hit.entry.id !== previous?.id;
}
