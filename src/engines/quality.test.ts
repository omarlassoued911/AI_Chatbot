import { describe, expect, it } from "vitest";
import { presentHassaniya } from "../i18n/hassaniyaText.ts";
import { HASSANIYA_GAP } from "../i18n/line.ts";
import { evaluateMuseumMessage } from "../integration/protocol.ts";
import { initialProgressState, type ProgressState } from "../integration/progressState.ts";
import { quizFor } from "../quizzes/content.ts";
import { QUIZ_STORAGE_KEY } from "../quizzes/store.ts";
import { appendAttempt } from "../quizzes/validate.ts";
import { generation1 } from "./generation1.ts";
import { generation2 } from "./generation2.ts";
import { generation3 } from "./generation3.ts";
import { generation4 } from "./generation4.ts";
import { generation5 } from "./generation5.ts";
import { getEngine } from "./registry.ts";
import type { ConversationTurn, EngineResponse, GenerationId } from "./types.ts";

const parent = { id: "parent-window" };
const self = { id: "evolve-window" };
const trusted = ["http://127.0.0.1:5173"];

function ask(
  engine: { respond: (request: { message: string; locale: "en" | "mey"; recentMessages: readonly ConversationTurn[] }) => EngineResponse },
  message: string,
  locale: "en" | "mey" = "en",
  recentMessages: readonly ConversationTurn[] = [],
): EngineResponse {
  return engine.respond({ message, locale, recentMessages });
}

function museum(data: unknown, state: ProgressState = initialProgressState) {
  return evaluateMuseumMessage({
    data,
    origin: trusted[0] ?? "",
    source: parent,
    parent,
    self,
    trustedOrigins: trusted,
    state,
  });
}

describe("targeted quality", () => {
  it("compares a prepared topic with a museum record in generation 2", () => {
    const response = ask(generation2, "What is the difference between ELIZA and ChatGPT?");
    expect(response.generation).toBe(2);
    expect(response.text).toContain("ELIZA");
    expect(response.text).toContain("ChatGPT");
    expect(response.text).toContain("rearranged sentences");
    expect(response.text).toContain("https://openai.com/index/chatgpt/");
    expect(response.text).not.toContain("two intents");
    expect(response.text).not.toContain("no document was retrieved");
    expect(response.knowledgeEntryIds).toEqual(expect.arrayContaining(["eliza", "H04"]));
  });

  it("keeps a genuine intent tie unresolved", () => {
    const response = ask(generation2, "what is the history");
    expect(response.text).toContain("two intents");
  });

  it("keeps a comparison of two prepared topics on the template", () => {
    const response = ask(generation2, "Compare Turing and ELIZA");
    expect(response.text).toContain("answer different questions");
    expect(response.text).toContain("rearranged sentences");
    expect(response.text).not.toContain("two intents");
    expect(response.text).not.toContain("openai.com");
  });

  it("leaves generation 1 on its prepared rule", () => {
    const response = ask(generation1, "What is the difference between ELIZA and ChatGPT?");
    expect(response.generation).toBe(1);
    expect(response.text).toContain("RULE MATCH");
    expect(response.text).toContain("matching patterns");
    expect(response.text).not.toContain("openai.com");
    expect(response.text).not.toContain("large language models");
  });

  it("compares ELIZA and ChatGPT from both local records in generation 4", () => {
    const response = ask(generation4, "What is the difference between ELIZA and ChatGPT?");
    expect(response.knowledgeEntryIds).toEqual(["eliza", "H04"]);
    expect(response.text).toContain("ELIZA");
    expect(response.text).toContain("ChatGPT");
    expect(response.text).toContain("https://dl.acm.org/doi/10.1145/365153.365168");
    expect(response.text).toContain("https://openai.com/index/chatgpt/");
    expect(response.text).toContain("does not create a historical relationship");
    expect(response.knowledgeEntryIds).not.toContain("transformer-2017");
  });

  it("compares the Transformer architecture with ELIZA", () => {
    const response = ask(generation4, "Compare the Transformer architecture with ELIZA.");
    expect(response.knowledgeEntryIds).toEqual(["eliza", "H07"]);
    expect(response.text).toContain("The Transformer architecture");
    expect(response.text).toContain("ELIZA");
    expect(response.text).toContain("https://research.google/pubs/attention-is-all-you-need/");
    expect(response.text).toContain("does not create a historical relationship");
  });

  it("orders ELIZA and ChatGPT by the years stored on the records", () => {
    const response = ask(generation4, "How did AI assistants evolve from ELIZA to ChatGPT?");
    expect(response.knowledgeEntryIds).toEqual(["eliza", "H04"]);
    expect(response.text).toContain("listed from earlier to later");
    expect(response.text).toContain("not a claim that the earlier record caused the later one");
    expect(response.text).toContain("ELIZA");
    expect(response.text).toContain("ChatGPT");
  });

  it("keeps fictional links labeled when a comparison includes one", () => {
    const explained = ask(generation4, "Can you explain CRISPR simply?");
    expect(explained.coverage).toBe("partial");
    expect(explained.knowledgeEntryIds).toEqual(expect.arrayContaining(["H02", "F03"]));
    expect(explained.text).toContain("fictional scenario");
    expect(explained.text).toContain("not evidence that the scenario happened");

    const compared = ask(
      generation4,
      "What is the difference between CRISPR and Axolotl-inspired regenerative medicine?",
    );
    expect(compared.knowledgeEntryIds).toEqual(["H02", "F03"]);
    expect(compared.coverage).toBe("partial");
    expect(compared.text).toContain("fictional scenario");
    expect(compared.text).toContain("not evidence that the scenario happened");
    expect(compared.text).toContain("does not prove a wider historical relationship");
  });

  it("keeps the ELIZA museum tour", () => {
    const response = ask(generation4, "Plan a museum tour about ELIZA");
    expect(response.coverage).toBe("grounded");
    expect(response.knowledgeEntryIds).toEqual(["turing-1950", "eliza", "transformer-2017"]);
    expect(response.text).toContain("This tour starts");
  });

  it("separates the Hassaniya notice from English record text", () => {
    const future = ask(generation5, "What might underwater data centers look like in 2032?", "mey");
    const retrieved = ask(generation3, "What is AlphaFold 2?", "mey");
    for (const response of [future, retrieved]) {
      const presented = presentHassaniya(response.text);
      expect(presented.notice).toBe(HASSANIYA_GAP);
      expect(presented.prose).not.toContain(HASSANIYA_GAP);
      expect(presented.fallback).not.toContain(HASSANIYA_GAP);
      expect(presented.fallback.length).toBeGreaterThan(20);
      expect(presented.prose).not.toMatch(/\sمع\s*$/);
    }
    expect(presentHassaniya(future.text).prose).not.toContain("Underwater");
    expect(presentHassaniya(future.text).fallback).toContain("Underwater");
    expect(presentHassaniya(retrieved.text).fallback).toContain("AlphaFold");
  });

  it("does not present an untranslated Hassaniya suggestion as Hassaniya", () => {
    const future = ask(generation5, "What might underwater data centers look like in 2032?", "mey");
    const retrieved = ask(generation3, "What is AlphaFold 2?", "mey");
    const planned = ask(generation4, "What is AlphaFold 2?", "mey");
    for (const response of [future, retrieved, planned]) {
      expect(response.text).toContain(HASSANIYA_GAP);
      const chips = response.followUps?.join("\n") ?? "";
      expect(chips).not.toContain(HASSANIYA_GAP);
      expect(chips.toLowerCase()).not.toContain("axolotl");
      expect(chips.toLowerCase()).not.toContain("ideal city");
    }
  });

  it("continues the ELIZA conversation in every generation", () => {
    const generations: GenerationId[] = [1, 2, 3, 4, 5];
    for (const generation of generations) {
      const engine = getEngine(generation);
      const first = ask(engine, "What is ELIZA?");
      const second = ask(engine, "Tell me more.", "en", [
        { role: "user", text: "What is ELIZA?", knowledgeEntryIds: [] },
        { role: "assistant", text: first.text, knowledgeEntryIds: first.knowledgeEntryIds },
      ]);
      expect(second.generation).toBe(generation);
      expect(second.coverage).not.toBe("not_found");
      expect(second.text.toLowerCase()).toContain("eliza");
    }
  });

  it("keeps museum progression and quiz scoring from unlocking a generation", () => {
    const rejected = museum({ type: "MUSEUM_PROGRESS_UPDATE", version: 99 });
    expect(rejected).toMatchObject({ status: "reject", reason: "version" });
    if (rejected.status === "reject") expect(rejected.state.unlockedGeneration).toBe(1);

    const accepted = museum({
      type: "MUSEUM_PROGRESS_UPDATE",
      version: 1,
      eventId: "evt-quality-1",
      sessionId: "visit-quality",
      sequence: 1,
      sentAt: "2026-12-04T00:00:00.000Z",
      payload: {
        completedGameIds: ["game-example-1"],
        completedGames: 1,
        currentGeneration: 2,
      },
    });
    expect(accepted.status).toBe("accept");
    if (accepted.status !== "accept") return;
    expect(accepted.state.unlockedGeneration).toBe(2);

    const duplicate = museum(
      {
        type: "MUSEUM_PROGRESS_UPDATE",
        version: 1,
        eventId: "evt-quality-1",
        sessionId: "visit-quality",
        sequence: 2,
        sentAt: "2026-12-04T00:01:00.000Z",
        payload: {
          completedGameIds: ["game-example-1", "game-example-2"],
          completedGames: 2,
          currentGeneration: 3,
        },
      },
      accepted.state,
    );
    expect(duplicate).toMatchObject({ status: "reject", reason: "duplicate" });
    if (duplicate.status === "reject") expect(duplicate.state.unlockedGeneration).toBe(2);

    const stale = museum(
      {
        type: "MUSEUM_PROGRESS_UPDATE",
        version: 1,
        eventId: "evt-quality-2",
        sessionId: "visit-quality",
        sequence: 1,
        sentAt: "2026-12-04T00:02:00.000Z",
        payload: {
          completedGameIds: ["game-example-1", "game-example-2", "game-example-3"],
          completedGames: 3,
          currentGeneration: 4,
        },
      },
      accepted.state,
    );
    expect(stale).toMatchObject({ status: "reject", reason: "out_of_order" });
    if (stale.status === "reject") expect(stale.state.unlockedGeneration).toBe(2);

    const saved = appendAttempt([], {
      generation: 1,
      score: 3,
      choices: quizFor(1, "en").questions.map((question) => ({
        questionId: question.id,
        optionId: question.correctId,
      })),
      completedAt: "2026-12-04T00:00:00.000Z",
    });
    expect(QUIZ_STORAGE_KEY).toBe("evolve.quizAttempts");
    expect(saved[0]?.score).toBe(3);
    expect(JSON.stringify(saved)).not.toContain("unlockedGeneration");
  });
});
