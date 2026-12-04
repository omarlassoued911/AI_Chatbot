import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { HASSANIYA_GAP } from "../i18n/line.ts";
import { citeSources, fictionLabel, sourceDetail, sourceHeading } from "../knowledge/epistemic.ts";
import { museumRecord } from "../knowledge/museum.ts";
import { getKnowledgeEntry, searchKnowledge } from "../knowledge/search.ts";
import { QUIZ_STORAGE_KEY } from "../quizzes/store.ts";
import { generation1 } from "./generation1.ts";
import { generation2 } from "./generation2.ts";
import { generation3 } from "./generation3.ts";
import { generation4 } from "./generation4.ts";
import { generation5 } from "./generation5.ts";
import type { ConversationTurn, EngineRequest, EngineResponse, Locale, ResponseEngine } from "./types.ts";

const root = resolve(import.meta.dirname, "../..");

function ask(
  engine: ResponseEngine,
  message: string,
  recentMessages: readonly ConversationTurn[] = [],
  locale: Locale = "en",
): EngineResponse {
  const request: EngineRequest = { message, locale, recentMessages };
  return engine.respond(request);
}

function prior(text: string, id?: string): ConversationTurn[] {
  return [{ role: "user", text, knowledgeEntryIds: id ? [id] : [] }];
}

describe("factual reliability", () => {
  it("labels a fictional workflow target and does not call the reply grounded", () => {
    const crispr = ask(generation4, "Can you explain CRISPR simply?");
    const underwater = ask(generation4, "What might underwater data centers look like in 2032?");
    for (const response of [crispr, underwater]) {
      expect(response.coverage).toBe("partial");
      expect(response.text).toContain("fictional scenario");
      expect(response.text).toContain("not evidence that the scenario happened");
      expect(response.text.toLowerCase()).not.toContain("has been achieved");
    }
    expect(crispr.knowledgeEntryIds).toEqual(expect.arrayContaining(["H02", "F03"]));
    expect(underwater.knowledgeEntryIds).toEqual(expect.arrayContaining(["F01", "F04"]));
    expect(crispr.text).toContain("CRISPR");
    expect(underwater.text).toContain("2046");
  });

  it("keeps a documented contribution distinct from a narrative link", () => {
    const documented = ask(generation4, "What is the Transformer architecture?");
    expect(documented.text).toContain("documented contribution");
    expect(documented.coverage).toBe("grounded");
    const narrative = ask(generation5, "What is CRISPR?");
    expect(narrative.knowledgeEntryIds).toContain("H02");
    expect(narrative.coverage).toBe("partial");
    expect(narrative.text).toContain("not evidence that the scenario happened");
    expect(narrative.sections?.find((section) => section.kind === "fact")?.body).toContain("fictional scenario");
  });

  it("names the linked fictional entry instead of calling the real subject fictional", () => {
    for (const locale of ["en", "fr", "ar", "mey"] as const) {
      for (const engine of [generation3, generation4, generation5]) {
        for (const question of ["AlphaFold", "CRISPR"]) {
          const reply = ask(engine, question, [], locale);
          const real = getKnowledgeEntry(reply.knowledgeEntryIds?.[0] ?? "");
          expect(real?.epistemicStatus).not.toBe("fictional_scenario");
          const everything = [reply.text, ...(reply.sections ?? []).map((section) => section.body)].join(" ");
          expect(everything).not.toContain(fictionLabel(locale));
          const disclosure = fictionLabel(locale, "|").split("|")[1] ?? "";
          expect(everything).toContain(disclosure);
        }
      }
    }
  });
});

describe("conversation continuity", () => {
  it("continues ELIZA without turning the early engines into later ones", () => {
    const history = prior("What is ELIZA?");
    const rules = ask(generation1, "Tell me more.", history);
    const templates = ask(generation2, "Tell me more.", history);
    const retrieved = ask(generation3, "Tell me more.", history);
    const future = ask(generation5, "Tell me more.", history);
    expect(rules.generation).toBe(1);
    expect(rules.text).toContain("RULE MATCH: REPEAT");
    expect(rules.text).toContain("ELIZA");
    expect(rules.text).toContain("same rule");
    expect(rules.text).not.toContain("What we know");
    expect(templates.generation).toBe(2);
    expect(templates.text).toContain("Continuing the previous topic: ELIZA");
    expect(templates.sections?.find((section) => section.heading === "Intent")?.body).toBe("Follow-up");
    expect(templates.text).not.toContain("What we know");
    expect(retrieved.knowledgeEntryIds).toEqual(["eliza"]);
    expect(retrieved.text).toContain("MIT");
    expect(future.generation).toBe(5);
    expect(future.knowledgeEntryIds).toEqual(["eliza"]);
    expect(future.text).toContain("What we know");
    expect(future.text).toContain("ELIZA");
    expect(future.coverage).not.toBe("not_found");
  });

  it("continues a museum record in each generation's own voice", () => {
    const history = prior("What is AlphaFold 2?", "H08");
    const rules = ask(generation1, "Tell me more.", history);
    const templates = ask(generation2, "Tell me more.", history);
    const planner = ask(generation4, "Tell me more.", history);
    const future = ask(generation5, "Tell me more.", history);
    expect(rules.text).toContain("RULE MATCH: REPEAT");
    expect(rules.text).toContain("AlphaFold");
    expect(rules.knowledgeEntryIds).toEqual(["H08"]);
    expect(rules.text).not.toContain("One possible future scenario");
    expect(templates.generation).toBe(2);
    expect(templates.text).toContain("Continuing the previous topic");
    expect(templates.text).toContain("template");
    expect(templates.knowledgeEntryIds).toEqual(["H08"]);
    expect(planner.knowledgeEntryIds).toContain("H08");
    expect(planner.coverage).toBe("partial");
    expect(planner.text).toContain("fictional scenario");
    expect(future.knowledgeEntryIds).toEqual(["H08"]);
    expect(future.text).toContain("AlphaFold");
    expect(future.text).toContain("What we know");
    expect(future.coverage).not.toBe("not_found");
  });

  it("resolves why, that, and an example from the previous topic", () => {
    const eliza = prior("What is ELIZA?");
    const whyRules = ask(generation1, "Why does that matter?", eliza);
    const whyTemplates = ask(generation2, "Why does that matter?", eliza);
    const whyRetrieved = ask(generation3, "Why does that matter?", eliza);
    const aboutIt = ask(generation3, "What about it?", eliza);
    expect(whyRules.text).toContain("REPEAT");
    expect(whyRules.text).toContain("ELIZA");
    expect(whyRules.text).not.toContain("NO PREVIOUS TOPIC");
    expect(whyTemplates.text).toContain("ELIZA matters because");
    expect(whyTemplates.generation).toBe(2);
    expect(whyRetrieved.knowledgeEntryIds).toEqual(["eliza"]);
    expect(whyRetrieved.text).toContain("Weizenbaum");
    expect(aboutIt.knowledgeEntryIds).toEqual(["eliza"]);

    const crispr = prior("What is CRISPR?", "H02");
    const summary = museumRecord("H02")!.i18n.en.summary;
    for (const engine of [generation1, generation2, generation3]) {
      const example = ask(engine, "Can you give me an example?", crispr);
      expect(example.text).toContain("does not include a separate example");
      expect(example.text).toContain(summary);
      expect(example.text.split(summary).length - 1).toBe(1);
      expect(example.knowledgeEntryIds).toContain("H02");
    }
    const futureExample = ask(generation5, "Can you give me an example?", crispr);
    expect(futureExample.knowledgeEntryIds).toEqual(["H02"]);
    expect(futureExample.text).toContain("CRISPR");
    expect(futureExample.text).toContain("not evidence that the scenario happened");
  });
});

describe("retrieval and readable sources", () => {
  it("reads a possessive iPhone question as the iPhone record", () => {
    const question = "Give a real-world example of the iPhone's effect.";
    expect(searchKnowledge(question)[0]?.entry.id).toBe("H05");
    for (const engine of [generation1, generation2, generation3, generation5]) {
      const response = ask(engine, question);
      expect(response.knowledgeEntryIds).toContain("H05");
      expect(response.text).toContain("https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/");
    }
    const planned = ask(generation4, question);
    expect(planned.knowledgeEntryIds).toContain("H05");
    expect(planned.text).toContain("iPhone");
  });

  it("compares two named museum records instead of asking which intent was meant", () => {
    const response = ask(generation2, "What is the difference between CRISPR and AlphaFold?");
    expect(response.knowledgeEntryIds).toEqual(expect.arrayContaining(["H02", "H08"]));
    expect(response.text).toContain("CRISPR");
    expect(response.text).toContain("AlphaFold");
    expect(response.text).not.toContain("two intents");
  });

  it("prints one museum summary and keeps the French description", () => {
    const record = museumRecord("H02")!;
    const english = ask(generation3, "Can you explain CRISPR simply?");
    expect(english.text.split(record.i18n.en.summary).length - 1).toBe(1);
    const french = ask(generation3, "Peux-tu expliquer CRISPR simplement ?", [], "fr");
    expect(record.description_fr).not.toBe(record.innovation_fr);
    expect(french.text).toContain(record.innovation_fr);
    expect(french.text).toContain(record.description_fr);
    expect(french.text.split(record.description_fr).length - 1).toBe(1);
  });

  it("shows source names and hosts instead of internal labels", () => {
    const alphafold = getKnowledgeEntry("H08")!;
    const iphone = getKnowledgeEntry("H05")!;
    const eliza = getKnowledgeEntry("eliza")!;
    expect(citeSources(alphafold, "en")).toContain("Primary source");
    expect(citeSources(alphafold, "en")).toContain("deepmind.google");
    expect(citeSources(alphafold, "en")).not.toContain("CASP14_2020_result");
    expect(citeSources(alphafold, "en")).not.toContain("primary_source");
    expect(sourceHeading(iphone.sources[0]!, "en")).toBe("Primary source");
    expect(sourceDetail(iphone.sources[0]!)).toBe("apple.com");
    expect(citeSources(eliza, "en")).toContain("Communications of the ACM");
    expect(citeSources(eliza, "en")).toContain("https://dl.acm.org/doi/10.1145/365153.365168");
    const reply = ask(generation3, "What is AlphaFold 2?");
    expect(reply.text).toContain("Primary source");
    expect(reply.text).toContain("deepmind.google");
    expect(reply.text).not.toContain("CASP14_2020_result");
  });

  it("keeps English, French, Arabic, and the Hassaniya fallback", () => {
    const english = ask(generation3, "What is ELIZA?", [], "en");
    expect(english.text).toContain("Communications of the ACM");
    const french = ask(generation1, "Qui est ELIZA ?", [], "fr");
    expect(french.text).toContain("ELIZA");
    expect(french.text).toContain("RÈGLE");
    const arabic = ask(generation3, "ما هو ألفافولد؟", [], "ar");
    expect(arabic.knowledgeEntryIds).toEqual(["H08"]);
    expect(arabic.text).toContain(museumRecord("H08")!.i18n.ar.summary);
    const hassaniya = ask(generation3, "What is AlphaFold 2?", [], "mey");
    expect(hassaniya.text).toContain(HASSANIYA_GAP);
    expect(hassaniya.text).toContain(museumRecord("H08")!.i18n.en.summary);
    expect(hassaniya.text).not.toContain(museumRecord("H08")!.i18n.ar.summary);
  });
});

describe("unchanged boundaries", () => {
  it("leaves quizzes, persistence, and museum progression outside these replies", () => {
    expect(QUIZ_STORAGE_KEY).toBe("evolve.quizAttempts");
    const database = readFileSync(resolve(root, "src/storage/conversationDb.ts"), "utf8");
    expect(database).toContain('const DB_NAME = "evolve"');
    expect(database).toContain('const STORE = "conversation"');
    expect(database).toContain("const DB_VERSION = 1");
    for (const relative of [
      "src/engines/context.ts",
      "src/engines/generation1.ts",
      "src/engines/generation2.ts",
      "src/engines/generation3.ts",
      "src/engines/generation4.ts",
      "src/engines/generation5.ts",
      "src/engines/workflow.ts",
      "src/knowledge/epistemic.ts",
      "src/knowledge/search.ts",
      "src/knowledge/museumAnswer.ts",
    ]) {
      const source = readFileSync(resolve(root, relative), "utf8");
      expect(source).not.toContain("fetch(");
      expect(source).not.toContain("useMuseumProgress");
      expect(source).not.toContain("postMessage");
      expect(source).not.toContain("unlockedGeneration");
    }
  });
});
