import type { ScoredEntry } from "../knowledge/schema.ts";

export type Locale = "en" | "fr" | "ar" | "mey";

export type GenerationId = 1 | 2 | 3 | 4 | 5;

export type Coverage = "grounded" | "partial" | "not_found";

export const RECENT_MESSAGE_WINDOW = 6;

export interface ConversationTurn {
  role: "user" | "assistant";
  text: string;
  knowledgeEntryIds?: readonly string[];
}

export interface EngineSection {
  heading: string;
  body: string;
  kind: "fact" | "plan" | "scenario" | "uncertainty";
}

export interface EngineResponse {
  text: string;
  generation: GenerationId;
  knowledgeEntryIds: string[];
  followUps?: string[];
  sections?: EngineSection[];
  coverage: Coverage;
}

export interface EngineRequest {
  message: string;
  locale: Locale;
  recentMessages: readonly ConversationTurn[];
  /** Ranked records for a lexical miss. Engines ignore this when lexical search already matched. */
  semanticHits?: readonly ScoredEntry[];
}

export interface ResponseEngine {
  generation: GenerationId;
  respond(request: EngineRequest): EngineResponse;
}
