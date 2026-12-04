import { getKnowledgeEntry } from "../knowledge/search.ts";
import type { ScoredEntry } from "../knowledge/schema.ts";

/**
 * Cosine cutoff for a lexical miss.
 * On 55 lexical misses, 0.84 with a 0.02 lead kept precision at 1.
 * A 0.83 cutoff accepted an Arabic question as ChatGPT (H04, 0.838) instead of ELIZA.
 */
export const SEMANTIC_MATCH_THRESHOLD = 0.84;

/** Reject a near tie. The protein paraphrase leads by 0.0221; the attention-model tie leads by 0.0048. */
export const SEMANTIC_MATCH_MARGIN = 0.02;

/** Static catalog. The service worker precaches this file; it is not part of the app shell. */
export const PASSAGE_CATALOG_URL = "/retrieval/passages.json";

export interface PassageEntry {
  id: string;
  passage: string;
  vector: readonly number[];
}

export interface PassageCatalog {
  model: string;
  dimensions: number;
  entries: PassageEntry[];
}

let catalog: PassageCatalog | null = null;
let loading: Promise<PassageCatalog | null> | null = null;

function isCatalog(value: unknown): value is PassageCatalog {
  if (!value || typeof value !== "object") return false;
  const record = value as { model?: unknown; dimensions?: unknown; entries?: unknown };
  if (record.model !== "Xenova/multilingual-e5-small" || record.dimensions !== 384) return false;
  if (!Array.isArray(record.entries) || record.entries.length === 0) return false;
  return record.entries.every((entry) => {
    if (!entry || typeof entry !== "object") return false;
    const item = entry as { id?: unknown; passage?: unknown; vector?: unknown };
    return (
      typeof item.id === "string" &&
      typeof item.passage === "string" &&
      item.passage.startsWith("passage: ") &&
      Array.isArray(item.vector) &&
      item.vector.length === 384 &&
      item.vector.every((coordinate) => typeof coordinate === "number")
    );
  });
}

/** Load the local catalog. A failure returns null so the caller can keep the lexical answer. */
export function loadPassageCatalog(): Promise<PassageCatalog | null> {
  if (catalog) return Promise.resolve(catalog);
  if (!loading) {
    loading = fetch(PASSAGE_CATALOG_URL)
      .then(async (response) => {
        if (!response.ok) return null;
        const body: unknown = await response.json();
        if (!isCatalog(body)) return null;
        catalog = body;
        return body;
      })
      .catch(() => null)
      .finally(() => {
        loading = null;
      });
  }
  return loading;
}

export function cosineSimilarity(left: readonly number[], right: readonly number[]): number {
  const length = Math.min(left.length, right.length);
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let index = 0; index < length; index += 1) {
    const a = left[index] ?? 0;
    const b = right[index] ?? 0;
    dot += a * b;
    leftNorm += a * a;
    rightNorm += b * b;
  }
  const denom = Math.sqrt(leftNorm) * Math.sqrt(rightNorm);
  return denom === 0 ? 0 : dot / denom;
}

/** Best record above the cutoff, or null when the nearest neighbor is too weak or too close. */
export function rankPassage(
  entries: readonly { id: string; vector: readonly number[] }[],
  vector: readonly number[],
): { id: string; score: number } | null {
  let bestId = "";
  let best = -1;
  let second = -1;
  for (const entry of entries) {
    const score = cosineSimilarity(vector, entry.vector);
    if (score > best) {
      second = best;
      best = score;
      bestId = entry.id;
    } else if (score > second) {
      second = score;
    }
  }
  if (best < SEMANTIC_MATCH_THRESHOLD) return null;
  if (best - second < SEMANTIC_MATCH_MARGIN) return null;
  return { id: bestId, score: best };
}

export async function semanticMatch(vector: readonly number[]): Promise<ScoredEntry[]> {
  const loaded = await loadPassageCatalog();
  if (!loaded) return [];
  const match = rankPassage(loaded.entries, vector);
  if (!match) return [];
  const entry = getKnowledgeEntry(match.id);
  if (!entry) return [];
  return [{ entry, score: match.score }];
}
