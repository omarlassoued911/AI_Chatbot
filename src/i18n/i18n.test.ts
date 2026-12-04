import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { generation1 } from "../engines/generation1.ts";
import { generation2 } from "../engines/generation2.ts";
import { generation3 } from "../engines/generation3.ts";
import { generation4 } from "../engines/generation4.ts";
import { generation5 } from "../engines/generation5.ts";
import type { EngineRequest, Locale } from "../engines/types.ts";
import { appendExchange } from "../features/chat/useConversation.ts";
import type { ChatMessage } from "../features/chat/types.ts";
import { knowledgeEntries } from "../knowledge/entries.ts";
import { entryCopy, entryField } from "../knowledge/view.ts";
import { presentHassaniya } from "./hassaniyaText.ts";
import { HASSANIYA_GAP, line } from "./line.ts";
import { localeDirection, localeLanguage } from "./locales.ts";
import { LOCALE_STORAGE_KEY, parseStoredLocale, readStoredLocale, writeStoredLocale } from "./preference.ts";
import { t } from "./ui.ts";

function ask(generation: 1 | 2 | 3 | 4 | 5, message: string, locale: Locale) {
  const request: EngineRequest = { message, locale, recentMessages: [] };
  if (generation === 1) return generation1.respond(request);
  if (generation === 2) return generation2.respond(request);
  if (generation === 3) return generation3.respond(request);
  if (generation === 4) return generation4.respond(request);
  return generation5.respond(request);
}

describe("language preference", () => {
  it("keeps only the four supported codes and persists the choice", () => {
    expect(parseStoredLocale("fr")).toBe("fr");
    expect(parseStoredLocale("mey")).toBe("mey");
    expect(parseStoredLocale("de")).toBe("en");
    expect(parseStoredLocale(null)).toBe("en");
    const memory = new Map<string, string>();
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
    };
    writeStoredLocale(storage, "ar");
    expect(memory.get(LOCALE_STORAGE_KEY)).toBe("ar");
    expect(readStoredLocale(storage)).toBe("ar");
    expect(readStoredLocale(null)).toBe("en");
  });

  it("does not clear a stored thread when the language changes", () => {
    const earlier: ChatMessage = {
      id: "old",
      role: "user",
      text: "What is ELIZA?",
      locale: "en",
      createdAt: "2026-12-03T00:00:00.000Z",
    };
    const next = appendExchange(
      [earlier],
      {
        id: "new-user",
        role: "user",
        text: "bonjour",
        locale: "fr",
        createdAt: "2026-12-03T00:00:02.000Z",
      },
      {
        id: "new-assistant",
        role: "assistant",
        text: "Bonjour.",
        locale: "fr",
        createdAt: "2026-12-03T00:00:03.000Z",
        generation: 1,
        coverage: "partial",
        knowledgeEntryIds: [],
      },
    );
    expect(next[0]).toEqual(earlier);
    expect(next[1]?.locale).toBe("fr");
    expect(next[2]?.locale).toBe("fr");
    const source = readFileSync(new URL("../features/chat/useConversation.ts", import.meta.url), "utf8");
    expect(source).toMatch(/loadConversation\(\)[\s\S]*?\}, \[\]\);/);
    expect(source).not.toMatch(/\}, \[locale\]\)/);
  });
});

describe("direction and Hassaniya limits", () => {
  it("uses right-to-left for Arabic and Hassaniya only", () => {
    expect(localeDirection("ar")).toBe("rtl");
    expect(localeDirection("mey")).toBe("rtl");
    expect(localeDirection("en")).toBe("ltr");
    expect(localeDirection("fr")).toBe("ltr");
    expect(localeLanguage("mey")).toBe("mey");
    expect(localeLanguage("ar")).toBe("ar");
  });

  it("discloses a missing Hassaniya string instead of copying Arabic", () => {
    const disclosed = line("mey", "Hello from the record.", "Bonjour.", "مرحبا من السجل.", undefined);
    expect(disclosed).toContain(HASSANIYA_GAP);
    expect(disclosed).toContain("Hello from the record.");
    expect(disclosed).not.toContain("مرحبا من السجل");
    const entry = knowledgeEntries[0];
    expect(entry).toBeDefined();
    if (!entry) return;
    expect(entryField({ ...entry, id: "not-reviewed" }, "mey", "summary")).toContain(HASSANIYA_GAP);
  });

  it("keeps the Hassaniya gap notice outside the English fallback", () => {
    const raw = `قاعدة المتحف تسجل ربط حكاية مع ${HASSANIYA_GAP}\nThe ideal city of 2046. هاذ الربط ما هوش دليل إن السيناريو صار.`;
    const presented = presentHassaniya(raw);
    expect(presented.notice).toBe(HASSANIYA_GAP);
    expect(presented.prose).toBe("قاعدة المتحف تسجل ربط حكاية. هاذ الربط ما هوش دليل إن السيناريو صار.");
    expect(presented.prose).not.toContain(HASSANIYA_GAP);
    expect(presented.prose).not.toContain("ideal city");
    expect(presented.fallback).toBe("The ideal city of 2046.");
    expect(presented.fallback).not.toContain(HASSANIYA_GAP);
  });

  it("keeps Hassaniya interface words distinct from the Arabic interface", () => {
    for (const key of ["send", "conversation", "you", "continue", "newConversation", "messageLabel"] as const) {
      expect(t("mey", key)).not.toBe(t("ar", key));
    }
    expect(t("mey", "send")).toBe("صيفط");
    expect(t("ar", "send")).toBe("إرسال");
  });
});

describe("reviewed knowledge translations", () => {
  it("covers every entry in French, Arabic, and curated Hassaniya", () => {
    for (const entry of knowledgeEntries) {
      for (const locale of ["fr", "ar", "mey"] as const) {
        const copy = entryCopy(entry.id, locale);
        expect(copy?.summary, entry.id).toBeTruthy();
        expect(copy?.historicalContext, entry.id).toBeTruthy();
        expect(copy?.whyItMatters, entry.id).toBeTruthy();
        expect(copy?.impact, entry.id).toBeTruthy();
        expect(copy?.summary).not.toBe(entry.summary);
        expect(entryField(entry, locale, "summary")).toBe(copy?.summary);
      }
      expect(entryCopy(entry.id, "mey")?.summary).not.toBe(entryCopy(entry.id, "ar")?.summary);
      expect(entryCopy(entry.id, "mey")?.status).toBe("curated");
      expect(entryCopy(entry.id, "fr")?.status).toBe("reviewed");
      expect(entryCopy(entry.id, "ar")?.status).toBe("reviewed");
    }
    const transistor = entryCopy("transistor", "fr");
    expect(transistor?.summary).toContain("1947");
    expect(transistor?.summary).toContain("John Bardeen");
    expect(transistor?.summary).toContain("Walter Brattain");
    expect(transistor?.whyItMatters).toContain("1956");
    const alex = entryCopy("alexnet", "ar");
    expect(alex?.historicalContext).toContain("15.3");
    expect(alex?.historicalContext).toContain("26.2");
    const paper = entryCopy("transformer-2017", "mey");
    expect(paper?.summary).toContain("Attention Is All You Need");
    expect(paper?.summary).toContain("2017");
    expect(paper?.summary).toContain("Ashish Vaswani");
  });
});

describe("engines follow the selected language", () => {
  it("translates a reply in every generation", () => {
    expect(ask(1, "hello", "fr").text).toContain("Bonjour");
    expect(ask(1, "مرحبا", "ar").text).toContain("مرحبا");
    expect(ask(2, "Pourquoi ELIZA compte", "fr").text).toContain("Weizenbaum");
    expect(ask(2, "Pourquoi ELIZA compte", "fr").text).not.toContain("Fixed template from weighted");
    const retrieved = ask(3, "ما هي إليزا", "ar");
    expect(retrieved.knowledgeEntryIds).toEqual(["eliza"]);
    expect(retrieved.text).toContain("1966");
    expect(retrieved.text).toContain("Communications of the ACM");
    expect(retrieved.text).toContain("https://dl.acm.org/doi/10.1145/365153.365168");
    const tour = ask(4, "Planifier une visite", "fr");
    expect(tour.coverage).toBe("grounded");
    expect(tour.text).toContain("parcours fixe");
    expect(tour.text).toContain("Weizenbaum");
    const future = ask(5, "What might follow from the transistor?", "ar");
    expect(future.sections?.map((section) => section.kind)).toEqual(["fact", "scenario", "uncertainty"]);
    expect(future.sections?.find((section) => section.kind === "fact")?.body).toContain("1947");
    expect(future.sections?.find((section) => section.kind === "fact")?.body).toContain("Computer History Museum");
    expect(future.sections?.find((section) => section.kind === "scenario")?.body).toContain("افتراضي");
    expect(future.text).not.toContain("This is speculative");
  });

  it("keeps an English message readable beside Arabic in one thread", () => {
    const english = ask(3, "What is ELIZA?", "en");
    const arabic = ask(3, "What is ELIZA?", "ar");
    expect(english.text).toContain("ELIZA was a program");
    expect(arabic.text).toContain("لم يكن يفهم الكلمات");
    expect(`${english.text}\n${arabic.text}`).toMatch(/[A-Za-z]/);
    expect(`${english.text}\n${arabic.text}`).toMatch(/[\u0600-\u06FF]/);
  });
});

describe("conversation expand copy", () => {
  it("has Expand and Collapse in every locale and keeps Hassaniya distinct", () => {
    for (const locale of ["en", "fr", "ar", "mey"] as const) {
      expect(t(locale, "expandConversation").trim()).not.toBe("");
      expect(t(locale, "collapseConversation").trim()).not.toBe("");
    }
    expect(t("mey", "expandConversation")).not.toBe(t("ar", "expandConversation"));
    expect(t("mey", "collapseConversation")).not.toBe(t("ar", "collapseConversation"));
  });
});
