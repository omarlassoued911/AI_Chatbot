import { describe, expect, it } from "vitest";
import { generation1 } from "../engines/generation1.ts";
import { generation3 } from "../engines/generation3.ts";
import type { EngineRequest } from "../engines/types.ts";
import { knowledgeEntries } from "./entries.ts";
import { getKnowledgeEntry, searchKnowledge } from "./search.ts";

function ask(message: string, recentMessages: EngineRequest["recentMessages"] = []) {
  return generation3.respond({ message, locale: "en", recentMessages });
}

describe("local knowledge base", () => {
  it("has twelve reviewed entries with traceable sources and real links", () => {
    expect(knowledgeEntries).toHaveLength(12);
    const ids = new Set(knowledgeEntries.map((entry) => entry.id));
    expect(ids.size).toBe(12);
    for (const entry of knowledgeEntries) {
      expect(entry.contentStatus).toBe("reviewed");
      expect(entry.sources.length).toBeGreaterThan(0);
      expect(entry.aliases.length).toBeGreaterThan(0);
      for (const source of entry.sources) {
        expect(source.title.length).toBeGreaterThan(0);
        expect(source.publisher.length).toBeGreaterThan(0);
        expect(source.url.startsWith("https://")).toBe(true);
      }
      for (const relatedId of entry.relatedEntryIds) {
        expect(ids.has(relatedId)).toBe(true);
        expect(relatedId).not.toBe(entry.id);
      }
    }
  });

  it("ranks a specific alias above unrelated entries and ignores an unknown query", () => {
    expect(searchKnowledge("Weizenbaum")[0]?.entry.id).toBe("eliza");
    expect(searchKnowledge("artificial intelligence")[0]?.entry.id).toBe("dartmouth-1956");
    expect(searchKnowledge("quantum blockchain")).toEqual([]);
  });
});

describe("generation 3 retrieval", () => {
  it("cites the local source for a known question", () => {
    const response = ask("What is ELIZA?");
    expect(response.generation).toBe(3);
    expect(response.coverage).toBe("grounded");
    expect(response.knowledgeEntryIds).toEqual(["eliza"]);
    expect(response.text).toContain("Weizenbaum");
    expect(response.text).toContain("Communications of the ACM");
    expect(response.text).toContain("https://dl.acm.org/doi/10.1145/365153.365168");
    expect(response.text).not.toContain("RULE MATCH");
    expect(response.sections?.find((section) => section.heading === "Sources")?.body).toContain(
      "Communications of the ACM",
    );
  });

  it("admits a gap instead of inventing an answer", () => {
    const response = ask("quantum blockchain");
    expect(response.coverage).toBe("not_found");
    expect(response.knowledgeEntryIds).toEqual([]);
    expect(response.text).toContain("offline knowledge base");
    expect(response.text).not.toMatch(/\b(?:invented in|19|20)\d{2}\b/);
  });

  it("retrieves two entries for a comparison", () => {
    const response = ask("compare ELIZA and the Transformer");
    expect(response.coverage).toBe("grounded");
    expect(response.knowledgeEntryIds).toEqual(expect.arrayContaining(["eliza", "transformer-2017"]));
    expect(response.text).toContain("Weizenbaum");
    expect(response.text).toContain("Attention Is All You Need");
    expect(response.sections?.find((section) => section.heading === "Intent")?.body).toBe(
      "Comparison",
    );
  });

  it("continues from the entry cited in the recent conversation", () => {
    const response = ask("tell me more", [
      {
        role: "assistant",
        text: "Earlier reply.",
        knowledgeEntryIds: ["eliza"],
      },
    ]);
    expect(response.knowledgeEntryIds).toEqual(["eliza"]);
    expect(response.coverage).toBe("grounded");
    expect(response.text).toContain("MIT");
    expect(response.sections?.find((section) => section.heading === "Intent")?.body).toBe(
      "Follow-up",
    );
  });

  it("answers differently from the rule engine for the same question", () => {
    const request: EngineRequest = {
      message: "What is ELIZA?",
      locale: "en",
      recentMessages: [],
    };
    const rules = generation1.respond(request);
    const retrieved = generation3.respond(request);
    expect(rules.text).not.toBe(retrieved.text);
    expect(retrieved.knowledgeEntryIds).toEqual(["eliza"]);
    expect(getKnowledgeEntry("eliza")?.sources[0]?.publisher).toBe("Communications of the ACM");
  });

  it("retrieves ELIZA in Hassaniya without copying the Arabic entry", () => {
    expect(ask("What is ELIZA?").text).not.toContain("Hassaniya");
    const arabic = generation3.respond({
      message: "What is ELIZA?",
      locale: "ar",
      recentMessages: [],
    });
    const hassaniya = generation3.respond({
      message: "What is ELIZA?",
      locale: "mey",
      recentMessages: [],
    });
    expect(hassaniya.text).toContain("Weizenbaum");
    expect(hassaniya.text).toContain("1966");
    expect(hassaniya.text).toContain("ما يفهم الكلمات شي");
    expect(hassaniya.text).not.toBe(arabic.text);
    expect(hassaniya.text).not.toContain("not a Hassaniya reply");
    expect(hassaniya.knowledgeEntryIds).toEqual(["eliza"]);
  });
});
