import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { generation1 } from "../engines/generation1.ts";
import { generation2 } from "../engines/generation2.ts";
import { generation3 } from "../engines/generation3.ts";
import { generation5 } from "../engines/generation5.ts";
import type { EngineRequest, Locale } from "../engines/types.ts";
import { HASSANIYA_GAP } from "../i18n/line.ts";
import rawMuseum from "../../innovations_rag_fr_improved_v1.1.json";
import { knowledgeEntries } from "./entries.ts";
import { citeSources, isFictional } from "./epistemic.ts";
import {
  museumChronological,
  museumKnowledgeEntries,
  museumRecord,
  museumRecords,
} from "./museum.ts";
import { getKnowledgeEntry, searchKnowledge, searchableEntries } from "./search.ts";
import { entryDisplayTitle, entryField } from "./view.ts";

const root = fileURLToPath(new URL("../..", import.meta.url));
const museumIds = ["H01", "H02", "H03", "H04", "H05", "H06", "H07", "H08", "F01", "F02", "F03", "F04"];

function ask(
  engine: { respond: (request: EngineRequest) => ReturnType<typeof generation3.respond> },
  message: string,
  locale: Locale = "en",
) {
  return engine.respond({ message, locale, recentMessages: [] });
}

describe("museum innovation database", () => {
  it("keeps the twelve supplied ids and the original chatbot ids distinct", () => {
    expect(museumRecords.map((record) => record.id).sort()).toEqual([...museumIds].sort());
    expect(knowledgeEntries).toHaveLength(12);
    expect(museumKnowledgeEntries).toHaveLength(12);
    expect(searchableEntries).toHaveLength(24);
    const chatbotIds = new Set(knowledgeEntries.map((entry) => entry.id));
    for (const id of museumIds) expect(chatbotIds.has(id)).toBe(false);
    expect(knowledgeEntries.every((entry) => entry.contentStatus === "reviewed")).toBe(true);
    expect(museumKnowledgeEntries.every((entry) => entry.contentStatus === "partial_translation")).toBe(true);
  });

  it("sorts the timeline and separates history from fiction", () => {
    expect(museumChronological().map((record) => record.year)).toEqual([
      2006, 2007, 2008, 2012, 2016, 2017, 2020, 2022, 2032, 2035, 2040, 2046,
    ]);
    for (const record of museumRecords) {
      if (record.id.startsWith("H")) {
        expect(record.epistemic_status).toBe("historical");
        expect(record.type).toBe("historique");
      } else {
        expect(record.epistemic_status).toBe("fictional_scenario");
        expect(record.type).toBe("fiction_future");
      }
    }
  });

  it("preserves French text, empty games, and Hassaniya gaps from the file", () => {
    const supplied = new Map(rawMuseum.innovations.map((item) => [item.id, item]));
    for (const record of museumRecords) {
      const source = supplied.get(record.id);
      expect(source?.description_fr).toBe(record.description_fr);
      expect(source?.innovation_fr).toBe(record.innovation_fr);
      expect(source?.impact_fr).toBe(record.impact_fr);
      expect(record.i18n.mey.title).toBeNull();
      expect(record.i18n.mey.summary).toBeNull();
      expect(record.i18n.mey.status).toBe("needs_native_review");
      expect(record.search_metadata.aliases.mey).toEqual([]);
      expect(record.search_metadata.mey_review_status).toBe("needs_native_speaker_review");
    }
    for (const id of ["H05", "H06", "H07", "H08"]) {
      expect(museumRecord(id)?.jeu).toBeNull();
      expect(museumRecord(id)?.game_status).toBe("not_defined");
    }
    expect(museumRecord("H01")?.jeu?.titre_fr).toBe("Cloud : Réparez le cluster");
    expect(museumRecord("F01")?.jeu?.scenarios_fr).toBeUndefined();
  });

  it("keeps museum relationships inside the museum set", () => {
    const ids = new Set(museumIds);
    for (const record of museumRecords) {
      for (const relation of record.relations) {
        expect(ids.has(relation.cible)).toBe(true);
        expect(relation.description_fr.length).toBeGreaterThan(0);
      }
    }
    expect(museumRecord("H07")?.relations[0]).toMatchObject({
      type: "contribution_documentee",
      cible: "H04",
    });
    expect(museumRecord("H08")?.relations[0]?.type).toBe("contribution_narrative");
    const transformer = getKnowledgeEntry("H07");
    expect(transformer?.links?.[0]).toMatchObject({ id: "H04", relation: "contribution_documentee" });
  });

  it("cites only the stored source URLs", () => {
    const iphone = getKnowledgeEntry("H05");
    const bitcoin = getKnowledgeEntry("H06");
    const transformer = getKnowledgeEntry("H07");
    const alphafold = getKnowledgeEntry("H08");
    const underwater = getKnowledgeEntry("F01");
    expect(iphone && citeSources(iphone, "en")).toContain(
      "https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/",
    );
    expect(bitcoin && citeSources(bitcoin, "en")).toContain("https://bitcoin.org/bitcoin.pdf");
    expect(transformer && citeSources(transformer, "en")).toContain(
      "https://research.google/pubs/attention-is-all-you-need/",
    );
    expect(alphafold && citeSources(alphafold, "en")).toContain("https://deepmind.google/science/alphafold/");
    expect(underwater && citeSources(underwater, "en")).toContain("does not include a source URL");
    expect(citeSources(iphone!, "en")).toContain("Primary source");
    expect(citeSources(iphone!, "en")).toContain("apple.com");
    expect(citeSources(iphone!, "en")).not.toContain("primary_source");
    expect(citeSources(iphone!, "en")).not.toContain("announcement_date_and_product_features");
  });
});

describe("museum retrieval", () => {
  it("finds the new historical entries from different wordings", () => {
    expect(searchKnowledge("What changed with the iPhone in 2007?")[0]?.entry.id).toBe("H05");
    expect(searchKnowledge("Apple smartphone")[0]?.entry.id).toBe("H05");
    expect(searchKnowledge("Who proposed Bitcoin?")[0]?.entry.id).toBe("H06");
    expect(searchKnowledge("What is the Transformer architecture?")[0]?.entry.id).toBe("H07");
    expect(searchKnowledge("How did AlphaFold help biology?")[0]?.entry.id).toBe("H08");
    expect(searchKnowledge("ما هو ألفاغولد؟")[0]?.entry.id).toBe("H08");
    expect(searchKnowledge("ألفافولد")[0]?.entry.id).toBe("H08");
    expect(searchKnowledge("شاشة لمسية")[0]?.entry.id).toBe("H05");
    const compared = searchKnowledge("Quelle est la différence entre CRISPR et AlphaFold ?").map(
      (hit) => hit.entry.id,
    );
    expect(compared).toEqual(expect.arrayContaining(["H02", "H08"]));
    expect(searchKnowledge("Are underwater data centers already a proven solution?")[0]?.entry.id).toBe("F01");
    expect(isFictional(searchKnowledge("underwater data centers")[0]!.entry)).toBe(true);
  });

  it("still ranks the original history questions first and misses an unknown topic", () => {
    expect(searchKnowledge("Weizenbaum")[0]?.entry.id).toBe("eliza");
    expect(searchKnowledge("artificial intelligence")[0]?.entry.id).toBe("dartmouth-1956");
    expect(searchKnowledge("quantum blockchain")).toEqual([]);
  });

  it("shows the Hassaniya gap instead of the Arabic museum summary", () => {
    const iphone = getKnowledgeEntry("H05");
    expect(iphone).toBeDefined();
    const hassaniya = entryField(iphone!, "mey", "summary");
    expect(hassaniya.startsWith(HASSANIYA_GAP)).toBe(true);
    expect(hassaniya).toContain(iphone!.summary);
    expect(hassaniya).not.toContain(museumRecord("H05")!.i18n.ar.summary);
    expect(entryDisplayTitle(iphone!, "mey")).toContain(HASSANIYA_GAP);
    expect(entryField(iphone!, "ar", "summary")).toBe(museumRecord("H05")!.i18n.ar.summary);
    expect(entryField(iphone!, "fr", "historicalContext")).toBe(museumRecord("H05")!.description_fr);
  });
});

describe("generation answers from both databases", () => {
  it("answers the museum questions without unlocking a later generation", () => {
    const iphone = ask(generation1, "What changed with the iPhone in 2007?");
    expect(iphone.generation).toBe(1);
    expect(iphone.knowledgeEntryIds).toEqual(["H05"]);
    expect(iphone.text).toContain("January 2007");
    expect(iphone.text).toContain("https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/");
    expect(iphone.text).toContain("RULE MATCH: MUSEUM");

    const bitcoin = ask(generation3, "Who proposed Bitcoin?");
    expect(bitcoin.generation).toBe(3);
    expect(bitcoin.knowledgeEntryIds).toEqual(["H06"]);
    expect(bitcoin.coverage).toBe("grounded");
    expect(bitcoin.text).toContain("Satoshi Nakamoto");
    expect(bitcoin.text).toContain("https://bitcoin.org/bitcoin.pdf");

    const architecture = ask(generation3, "What is the Transformer architecture?");
    expect(architecture.knowledgeEntryIds[0]).toBe("H07");
    expect(architecture.text).toContain("Attention Is All You Need");
    expect(architecture.text).toContain("https://research.google/pubs/attention-is-all-you-need/");
    expect(architecture.text).toContain("documented contribution");

    const biology = ask(generation1, "How did AlphaFold help biology?");
    expect(biology.generation).toBe(1);
    expect(biology.knowledgeEntryIds).toEqual(["H08"]);
    expect(biology.text).toContain("CASP14");
    expect(biology.text).toContain("https://deepmind.google/blog/alphafold-a-solution-to-a-50-year-old-grand-challenge-in-biology/");

    expect(ask(generation1, "help").text).toContain("Turing");
    expect(ask(generation1, "help").knowledgeEntryIds).toEqual([]);
    expect(ask(generation1, "Hello").text).toContain("RULE MATCH: GREETING");
  });

  it("compares CRISPR and AlphaFold in French and answers AlphaFold in Arabic", () => {
    const compared = ask(generation2, "Quelle est la différence entre CRISPR et AlphaFold ?", "fr");
    expect(compared.generation).toBe(2);
    expect(compared.knowledgeEntryIds).toEqual(expect.arrayContaining(["H02", "H08"]));
    expect(compared.text).toContain("CRISPR");
    expect(compared.text).toContain("AlphaFold");
    expect(compared.text).toContain("https://doi.org/10.1126/science.1225829");

    const arabic = ask(generation3, "ما هو ألفاغولد؟", "ar");
    expect(arabic.knowledgeEntryIds).toEqual(["H08"]);
    expect(arabic.text).toContain("ألفافولد");
    expect(arabic.text).toContain("https://deepmind.google/science/alphafold/");

    const hassaniya = ask(generation3, "What is AlphaFold?", "mey");
    expect(hassaniya.text).toContain(HASSANIYA_GAP);
    expect(hassaniya.text).not.toContain(museumRecord("H08")!.i18n.ar.summary);
  });

  it("labels underwater data centers as museum fiction", () => {
    const response = ask(generation5, "Are underwater data centers already a proven solution?");
    expect(response.generation).toBe(5);
    expect(response.knowledgeEntryIds).toContain("F01");
    expect(response.coverage).toBe("partial");
    expect(response.text).toContain("fictional scenario");
    expect(response.text).toContain("does not include a source URL");
    expect(response.text).not.toContain("https://");
    expect(response.sections?.find((section) => section.kind === "scenario")?.body).toContain("2032");
    expect(response.sections?.find((section) => section.kind === "fact")?.body).toContain("not a documented achievement");
  });

  it("retrieves offline and does not touch museum progression", () => {
    expect(searchKnowledge("iPhone")[0]?.entry.id).toBe("H05");
    for (const relative of ["src/knowledge/museum.ts", "src/knowledge/search.ts", "src/knowledge/museumAnswer.ts"]) {
      const source = readFileSync(resolve(root, relative), "utf8");
      expect(source).not.toContain("fetch(");
      expect(source).not.toContain("useMuseumProgress");
      expect(source).not.toContain("postMessage");
      expect(source).not.toContain("unlockedGeneration");
    }
  });
});
