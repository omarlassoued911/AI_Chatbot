import type { EngineRequest, EngineResponse, ResponseEngine, RetrievalTrace } from "./types.ts";

/**
 * Answer a request and record whether the neural embedding actually decided the cited entry.
 *
 * Engines are pure and deterministic, so we compare the reply with and without the semantic
 * hits. The trace is attached only when the hits changed the citations and the reply now cites
 * the top hit. A visitor never sees "matched by meaning" for a keyword match, for a fixed tour
 * that happens to include the same entry, or when the model was unavailable (no hits).
 */
export function respondWithAttribution(
  engine: ResponseEngine,
  request: EngineRequest,
): EngineResponse & { retrieval?: RetrievalTrace } {
  const response = engine.respond(request);
  const top = request.semanticHits?.[0];
  if (!top) return response;
  if (!response.knowledgeEntryIds.includes(top.entry.id)) return response;
  const baseline = engine.respond({ ...request, semanticHits: undefined });
  if (baseline.knowledgeEntryIds.includes(top.entry.id)) return response;
  return { ...response, retrieval: { method: "semantic", score: top.score, entryId: top.entry.id } };
}
