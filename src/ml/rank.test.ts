import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { searchKnowledge, searchableEntries } from "../knowledge/search.ts";
import calibration from "./calibration.json" with { type: "json" };
import { allPassages } from "./passageText.ts";
import {
  loadPassageCatalog,
  PASSAGE_CATALOG_URL,
  rankPassage,
  semanticMatch,
  SEMANTIC_MATCH_MARGIN,
  SEMANTIC_MATCH_THRESHOLD,
  type PassageCatalog,
} from "./rank.ts";
import { retrievalCases } from "./retrievalCases.ts";

const root = resolve(import.meta.dirname, "../..");
const passages = JSON.parse(readFileSync(resolve(root, "public/retrieval/passages.json"), "utf8")) as PassageCatalog;

describe("precomputed passages", () => {
  it("serves the catalog as a local JSON asset instead of a bundled module", () => {
    const source = readFileSync(resolve(import.meta.dirname, "rank.ts"), "utf8");
    expect(source).toContain(`"${PASSAGE_CATALOG_URL}"`);
    expect(source).not.toContain('from "./passages.json"');
    expect(passages.model).toBe("Xenova/multilingual-e5-small");
    expect(passages.dimensions).toBe(384);
    expect(passages.entries.map((entry) => entry.id)).toEqual(searchableEntries.map((entry) => entry.id));
    expect(passages.entries.map((entry) => entry.passage)).toEqual(allPassages().map((entry) => entry.text));
    for (const entry of passages.entries) expect(entry.vector).toHaveLength(384);
    expect(SEMANTIC_MATCH_THRESHOLD).toBe(0.84);
    expect(SEMANTIC_MATCH_MARGIN).toBe(0.02);
  });

  it("keeps precision at 1 on the measured lexical misses", () => {
    const byText = new Map(calibration.map((item) => [item.text, item.vector]));
    let goldCount = 0;
    let hits = 0;
    let misses = 0;
    let wrong = 0;
    let negatives = 0;
    let negativeFalse = 0;
    for (const item of retrievalCases) {
      const vector = byText.get(item.text);
      expect(vector, item.text).toBeDefined();
      const ranked = rankPassage(passages.entries, vector ?? []);
      expect(ranked?.id ?? null, item.text).toBe(item.match);
      if (item.kind === "named" || item.kind === "ambiguous") continue;
      if (searchKnowledge(item.text).length > 0) continue;
      if (item.gold) {
        goldCount += 1;
        if (!ranked) misses += 1;
        else if (ranked.id === item.gold) hits += 1;
        else wrong += 1;
      } else {
        negatives += 1;
        if (ranked) negativeFalse += 1;
      }
    }
    expect({ goldCount, hits, misses, wrong, negatives, negativeFalse }).toEqual({
      goldCount: 43,
      hits: 4,
      misses: 39,
      wrong: 0,
      negatives: 12,
      negativeFalse: 0,
    });
    expect(hits / (hits + wrong + negativeFalse)).toBe(1);
  });

  it("returns no record when the catalog cannot be loaded", async () => {
    expect(await semanticMatch(new Array(384).fill(0))).toEqual([]);
    expect(await loadPassageCatalog()).toBeNull();
  });
});
