import { describe, expect, it } from "vitest";
import { getKnowledgeEntry } from "../knowledge/search.ts";
import { shouldRetrieveSemantically } from "../ml/retrieve.ts";
import { isCarryForward } from "./context.ts";
import { respondWithAttribution } from "./attribution.ts";
import { generation2 } from "./generation2.ts";
import { generation3 } from "./generation3.ts";
import { generation4 } from "./generation4.ts";
import { generation5 } from "./generation5.ts";
import type { EngineRequest } from "./types.ts";

const mould = "the mould that killed nearby bacteria in a hospital dish";
const penicillin = getKnowledgeEntry("penicillin")!;
const eliza = getKnowledgeEntry("eliza")!;

function request(message: string, extra: Partial<EngineRequest> = {}): EngineRequest {
  return { message, locale: "en", recentMessages: [], ...extra };
}

describe("neural retrieval attribution", () => {
  it("marks a reply as matched by meaning only when the embedding chose the cited entry", () => {
    for (const engine of [generation3, generation4, generation5]) {
      const response = respondWithAttribution(engine, request(mould, { semanticHits: [{ entry: penicillin, score: 0.852 }] }));
      expect(response.knowledgeEntryIds).toContain("penicillin");
      expect(response.retrieval).toEqual({ method: "semantic", score: 0.852, entryId: "penicillin" });
    }
  });

  it("never claims a neural match for keyword hits, missing models, or rule engines", () => {
    // The keyword search already finds ELIZA, so the neural hit changed nothing.
    const lexical = respondWithAttribution(generation3, request("What is ELIZA?", { semanticHits: [{ entry: eliza, score: 0.95 }] }));
    expect(lexical.knowledgeEntryIds).toContain("eliza");
    expect(lexical.retrieval).toBeUndefined();

    // Model unavailable: no hits, no badge.
    expect(respondWithAttribution(generation3, request(mould)).retrieval).toBeUndefined();

    // Generation 2 ignores semantic hits entirely.
    const rules = respondWithAttribution(generation2, request(mould, { semanticHits: [{ entry: penicillin, score: 0.9 }] }));
    expect(rules.retrieval).toBeUndefined();

    // Help never uses the neighbour, so it is not attributed to it.
    const help = respondWithAttribution(generation3, request("help", { semanticHits: [{ entry: penicillin, score: 0.99 }] }));
    expect(help.retrieval).toBeUndefined();
  });

  it("does not hijack a new full question as a follow-up just because it contains 'that'", () => {
    // Found in a real browser run: after an ELIZA answer, the paraphrase was answered as "more ELIZA".
    const afterEliza = [
      { role: "user" as const, text: "What is ELIZA?" },
      { role: "assistant" as const, text: "ELIZA…", knowledgeEntryIds: ["eliza"] },
    ];
    expect(isCarryForward(mould)).toBe(false);
    expect(shouldRetrieveSemantically(3, mould, afterEliza)).toBe(true);
    const response = respondWithAttribution(
      generation3,
      request(mould, { recentMessages: afterEliza, semanticHits: [{ entry: penicillin, score: 0.852 }] }),
    );
    expect(response.knowledgeEntryIds).toEqual(["penicillin"]);
    expect(response.retrieval?.entryId).toBe("penicillin");

    // Short pronoun follow-ups still continue the previous topic.
    for (const followUp of ["why is that?", "tell me about it", "explique cela", "اشرح هذا", "tell me more"]) {
      expect(isCarryForward(followUp), followUp).toBe(true);
    }
  });
});
