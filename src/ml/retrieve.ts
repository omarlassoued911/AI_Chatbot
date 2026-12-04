import { isCarryForward, namesDistinctEntry, previousEntry } from "../engines/context.ts";
import { hasPhrase, normalizeMessage } from "../engines/text.ts";
import type { ConversationTurn, GenerationId } from "../engines/types.ts";
import { searchKnowledge } from "../knowledge/search.ts";
import type { ScoredEntry } from "../knowledge/schema.ts";
import { openLocalEmbedder, type EmbedResult, type LocalEmbedder } from "./embedClient.ts";
import { queryText } from "./passageText.ts";
import { semanticMatch } from "./rank.ts";

const skipPhrases = [
  "help",
  "what can you do",
  "aide",
  "مساعدة",
  "عاوني",
  "عاونّي",
  "who are you",
  "what are you",
  "language model",
  "llm",
  "qui es tu",
  "من أنت",
  "شكون نت",
  "شكون انت",
];

/**
 * off: the offline AI pack is not installed, so no worker is started and no model file is read.
 * idle → loading → ready: the pack is installed and the model is warming up / usable.
 * failed: the worker or model failed once; this session stays on keyword retrieval.
 */
export type SemanticState = "off" | "idle" | "loading" | "ready" | "failed";

/** While the model is still loading, a reply waits at most this long before using keywords alone. */
export const FIRST_LOAD_WAIT_MS = 6_000;
/** Once loaded, one query takes well under a second; this cap only guards against a stuck worker. */
const READY_WAIT_MS = 15_000;

let embedder: LocalEmbedder | null = null;
let enabled = false;
let state: SemanticState = "off";
const listeners = new Set<(state: SemanticState) => void>();

function setState(next: SemanticState) {
  if (next === state) return;
  state = next;
  for (const listener of listeners) listener(next);
}

export function semanticState(): SemanticState {
  return state;
}

export function subscribeSemanticState(listener: (state: SemanticState) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Called when the offline AI pack is found, installed, or removed. */
export function setSemanticRetrievalEnabled(next: boolean): void {
  if (next === enabled && state !== "failed") return;
  enabled = next;
  embedder?.close();
  embedder = null;
  setState(next ? "idle" : "off");
}

function fail(owner: LocalEmbedder) {
  if (embedder !== owner) return;
  owner.close();
  embedder = null;
  setState("failed");
}

async function embedOnce(text: string): Promise<EmbedResult> {
  embedder ??= openLocalEmbedder();
  const owner = embedder;
  if (state === "idle") setState("loading");
  const result = await owner.embed(text);
  if (embedder !== owner) return { ok: false, error: "The local embedder was reset." };
  if (result.ok) setState("ready");
  else fail(owner);
  return result;
}

/** Start loading the model in the background so the first semantic question does not wait. */
export function warmSemanticRetrieval(): void {
  if (!enabled || state !== "idle") return;
  void embedOnce(queryText("warm up")).catch(() => {
    if (embedder) fail(embedder);
  });
}

/** Semantic ranking runs only for G3–G5 after lexical search, help, identity, and follow-ups miss. */
export function shouldRetrieveSemantically(
  generation: GenerationId,
  message: string,
  recentMessages: readonly ConversationTurn[] = [],
): boolean {
  if (generation < 3) return false;
  const normalized = normalizeMessage(message);
  if (!normalized) return false;
  if (searchKnowledge(message).length > 0) return false;
  if (skipPhrases.some((phrase) => hasPhrase(normalized, phrase))) return false;
  const remembered = previousEntry(recentMessages);
  if (remembered && isCarryForward(message) && !namesDistinctEntry(message, remembered)) return false;
  return true;
}

/** Embed one question in the worker. An empty list leaves the existing keyword path in place. */
export async function retrieveSemantic(message: string): Promise<ScoredEntry[]> {
  if (!enabled || state === "failed" || state === "off") return [];
  const waitMs = state === "ready" ? READY_WAIT_MS : FIRST_LOAD_WAIT_MS;
  try {
    const result = await Promise.race([
      embedOnce(queryText(message)),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), waitMs)),
    ]);
    // A timeout leaves the model loading in the background; this reply simply uses keywords.
    if (!result || !result.ok) return [];
    return await semanticMatch(result.embedding);
  } catch {
    if (embedder) fail(embedder);
    return [];
  }
}
