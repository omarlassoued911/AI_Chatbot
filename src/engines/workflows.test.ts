import { describe, expect, it } from "vitest";
import { appendRevisit, revisitQuestion } from "../features/chat/continuity.ts";
import type { ChatMessage } from "../features/chat/types.ts";
import { generation3 } from "./generation3.ts";
import { generation4 } from "./generation4.ts";
import { generation5 } from "./generation5.ts";
import type { EngineRequest } from "./types.ts";
import { defaultTourIds } from "./workflow.ts";

function ask(
  engine: { respond: (request: EngineRequest) => ReturnType<typeof generation4.respond> },
  message: string,
) {
  return engine.respond({ message, locale: "en", recentMessages: [] });
}

const prior: ChatMessage[] = [
  {
    id: "u1",
    role: "user",
    text: "What is ELIZA?",
    locale: "en",
    createdAt: "2026-12-03T00:00:00.000Z",
  },
  {
    id: "a1",
    role: "assistant",
    text: "RULE MATCH: ELIZA. A prepared rule.",
    locale: "en",
    createdAt: "2026-12-03T00:00:01.000Z",
    generation: 1,
    coverage: "partial",
    knowledgeEntryIds: [],
  },
];

describe("generation 4 workflows", () => {
  it("builds a museum tour from the matched entry and its stored links", () => {
    const response = ask(generation4, "Plan a museum tour about ELIZA");
    expect(response.coverage).toBe("grounded");
    expect(response.knowledgeEntryIds).toEqual(["turing-1950", "eliza", "transformer-2017"]);
    expect(response.sections?.map((section) => section.heading)).toEqual([
      "Classify",
      "Retrieve",
      "Connect",
      "Compose",
    ]);
    expect(response.sections?.every((section) => section.kind === "plan")).toBe(true);
    expect(response.text).toContain("Weizenbaum");
    expect(response.text).toContain("did not browse the web");
    expect(response.text).not.toContain("quantum");
  });

  it("uses a fixed default path only when a tour names no entry", () => {
    const response = ask(generation4, "Plan a museum tour");
    expect(response.knowledgeEntryIds).toEqual([...defaultTourIds]);
    expect(response.text).toContain("fixed default museum path");
  });

  it("connects a discovery only through relatedEntryIds", () => {
    const response = ask(generation4, "Connect related discoveries to the transistor");
    expect(response.knowledgeEntryIds).toEqual(["transistor", "eniac"]);
    expect(response.text).toContain("ENIAC");
    expect(response.sections?.find((section) => section.heading === "Connect")?.body).toContain(
      "eniac",
    );
  });

  it("writes a multi-step learning plan from entry fields", () => {
    const response = ask(generation4, "Make a learning plan for penicillin");
    expect(response.coverage).toBe("grounded");
    expect(response.sections?.filter((section) => section.kind === "plan").length).toBeGreaterThanOrEqual(
      3,
    );
    expect(response.text).toContain("Learning plan for Penicillin");
    expect(response.text).toContain("Fleming");
    expect(response.text).toContain("lists no related entry");
    expect(response.knowledgeEntryIds).toEqual(["penicillin"]);
  });

  it("does not invent a tour for an unknown subject", () => {
    const response = ask(generation4, "Plan a museum tour about quantum blockchain");
    expect(response.coverage).toBe("not_found");
    expect(response.knowledgeEntryIds).toEqual([]);
    expect(response.text).toContain("offline knowledge base");
    expect(response.text).not.toContain("Stop 1");
  });

  it("differs from the generation 3 retrieval reply", () => {
    const older = ask(generation3, "What is ELIZA?");
    const newer = ask(generation4, "What is ELIZA?");
    expect(newer.text).not.toBe(older.text);
    expect(newer.knowledgeEntryIds).toContain("turing-1950");
  });
});

describe("generation 5 scenarios", () => {
  it("labels established facts, one scenario, and what remains uncertain", () => {
    const response = ask(generation5, "What is the future of the transistor?");
    expect(response.coverage).toBe("grounded");
    expect(response.sections?.map((section) => section.heading)).toEqual([
      "What we know",
      "One possible future scenario",
      "What remains uncertain",
    ]);
    expect(response.sections?.map((section) => section.kind)).toEqual([
      "fact",
      "scenario",
      "uncertainty",
    ]);
    const fact = response.sections?.find((section) => section.kind === "fact");
    const scenario = response.sections?.find((section) => section.kind === "scenario");
    expect(fact?.body).toContain("1947");
    expect(fact?.body).toContain("Computer History Museum");
    expect(scenario?.body).toContain("speculative");
    expect(scenario?.body).toContain("Assumption:");
    expect(scenario?.body).not.toMatch(/\b(?:19|20)\d{2}\b/);
    expect(scenario?.body).not.toMatch(/\d+\s*%/);
    expect(response.text).toContain("not a prediction");
  });

  it("uses a recorded cross-field link and refuses an unrecorded one", () => {
    const linked = ask(generation5, "What might follow from Shakey?");
    expect(linked.sections?.find((section) => section.kind === "fact")?.body).toContain(
      "recorded link between two fields",
    );
    const unlinked = ask(generation5, "What might follow from ELIZA and penicillin?");
    expect(unlinked.knowledgeEntryIds).toEqual(expect.arrayContaining(["eliza", "penicillin"]));
    expect(unlinked.sections?.find((section) => section.kind === "fact")?.body).toContain(
      "does not record a direct link",
    );
  });

  it("does not invent a scenario when nothing is retrieved", () => {
    const response = ask(generation5, "quantum blockchain");
    expect(response.coverage).toBe("not_found");
    expect(response.sections?.some((section) => section.kind === "scenario")).toBe(false);
    expect(response.text).toContain("will not invent a future");
  });

  it("returns the same scenario for the same question", () => {
    const request: EngineRequest = {
      message: "What might follow from Shakey?",
      locale: "en",
      recentMessages: [],
    };
    expect(generation5.respond(request)).toEqual(generation5.respond(request));
  });
});

describe("conversation continuity across five generations", () => {
  it("keeps the generation 1 reply when the question is revisited later", () => {
    expect(revisitQuestion(prior, 4)).toBe("What is ELIZA?");
    expect(revisitQuestion(prior, 5)).toBe("What is ELIZA?");
    const withFourth = appendRevisit(
      prior,
      "What is ELIZA?",
      generation4.respond({ message: "What is ELIZA?", locale: "en", recentMessages: [] }),
      () => "new-4",
      () => "2026-12-03T00:00:02.000Z",
    );
    const withFifth = appendRevisit(
      prior,
      "What is ELIZA?",
      generation5.respond({ message: "What is ELIZA?", locale: "en", recentMessages: [] }),
      () => "new-5",
      () => "2026-12-03T00:00:03.000Z",
    );
    expect(withFourth[1]?.generation).toBe(1);
    expect(withFourth[1]?.text).toContain("RULE MATCH: ELIZA");
    expect(withFourth[3]?.generation).toBe(4);
    expect(withFifth[1]?.generation).toBe(1);
    expect(withFifth[3]?.generation).toBe(5);
    expect(withFifth[3]?.sections?.some((section) => section.kind === "scenario")).toBe(true);
  });
});
