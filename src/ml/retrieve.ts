import { isCarryForward, namesDistinctEntry, previousEntry } from "../engines/context.ts";
import { hasPhrase, normalizeMessage } from "../engines/text.ts";
import type { ConversationTurn, GenerationId } from "../engines/types.ts";
import { searchKnowledge } from "../knowledge/search.ts";
import type { ScoredEntry } from "../knowledge/schema.ts";
import { openLocalEmbedder, type LocalEmbedder } from "./embedClient.ts";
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

let embedder: LocalEmbedder | null = null;
let unavailable = false;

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

/** Embed one question in the worker. An empty list leaves the existing engine path in place. */
export async function retrieveSemantic(message: string): Promise<ScoredEntry[]> {
  if (unavailable) return [];
  try {
    embedder ??= openLocalEmbedder();
    const result = await embedder.embed(queryText(message));
    if (!result.ok) {
      embedder.close();
      embedder = null;
      unavailable = true;
      return [];
    }
    return await semanticMatch(result.embedding);
  } catch {
    embedder?.close();
    embedder = null;
    unavailable = true;
    return [];
  }
}
