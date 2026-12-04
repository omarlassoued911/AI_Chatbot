import { describe, expect, it } from "vitest";
import { generation1 } from "../engines/generation1.ts";
import { generation2 } from "../engines/generation2.ts";
import { generation3 } from "../engines/generation3.ts";
import { generation5 } from "../engines/generation5.ts";
import type { EngineResponse, Locale } from "../engines/types.ts";
import { HASSANIYA_GAP } from "../i18n/line.ts";
import { isFictional } from "./epistemic.ts";
import { museumRecord } from "./museum.ts";
import { searchKnowledge } from "./search.ts";

const directQuestions: { locale: Locale; text: string; expected: string }[] = [
  { locale: "en", text: "Why did the iPhone change mobile phones?", expected: "H05" },
  { locale: "en", text: "How does Bitcoin work without a bank?", expected: "H06" },
  { locale: "en", text: "Can you explain CRISPR simply?", expected: "H02" },
  { locale: "en", text: "What is AlphaFold 2 used for?", expected: "H08" },
  { locale: "en", text: "What might underwater data centers look like in 2032?", expected: "F01" },
  { locale: "fr", text: "Pourquoi l’iPhone a-t-il changé les téléphones mobiles ?", expected: "H05" },
  { locale: "fr", text: "Comment Bitcoin fonctionne-t-il sans banque ?", expected: "H06" },
  { locale: "fr", text: "Peux-tu expliquer CRISPR simplement ?", expected: "H02" },
  { locale: "fr", text: "À quoi sert AlphaFold 2 ?", expected: "H08" },
  { locale: "fr", text: "À quoi pourraient ressembler les centres de données sous-marins en 2032 ?", expected: "F01" },
  { locale: "ar", text: "لماذا غيّر آيفون الهواتف المحمولة؟", expected: "H05" },
  { locale: "ar", text: "كيف يعمل بيتكوين دون بنك؟", expected: "H06" },
  { locale: "ar", text: "هل يمكنك شرح كريسبر ببساطة؟", expected: "H02" },
  { locale: "ar", text: "فيم يُستخدم ألفافولد 2؟", expected: "H08" },
  { locale: "ar", text: "كيف قد تبدو مراكز البيانات تحت الماء في 2032؟", expected: "F01" },
];

const paperQuestions = [
  "Why was the Transformer paper important?",
  "Pourquoi l’article sur le Transformer était-il important ?",
  "لماذا كانت ورقة ترانسفورمر مهمة؟",
];

function ask(message: string, locale: Locale): EngineResponse {
  return generation1.respond({ message, locale, recentMessages: [] });
}

describe("natural museum questions", () => {
  it("retrieves the named record and cites a stored source", () => {
    for (const question of directQuestions) {
      const hits = searchKnowledge(question.text);
      const reply = ask(question.text, question.locale);
      expect(hits[0]?.entry.id, question.text).toBe(question.expected);
      expect(reply.generation, question.text).toBe(1);
      expect(reply.knowledgeEntryIds, question.text).toEqual([question.expected]);
      const record = museumRecord(question.expected);
      expect(record, question.text).toBeDefined();
      if (record!.sources.length > 0) {
        expect(reply.text, question.text).toContain(record!.sources[0]!.url);
      } else {
        expect(reply.text, question.text).toMatch(/source URL|URL source|رابط مصدر/);
      }
      if (question.expected.startsWith("F")) {
        expect(isFictional(hits[0]!.entry)).toBe(true);
        expect(reply.text.toLowerCase()).toMatch(/fictional|fictif|خيالي/);
      } else {
        expect(isFictional(hits[0]!.entry)).toBe(false);
        expect(reply.coverage).toBe("grounded");
      }
    }
  });

  it("keeps both Transformer records and answers from the paper", () => {
    for (const text of paperQuestions.slice(0, 2)) {
      const hits = searchKnowledge(text).map((hit) => hit.entry.id);
      expect(hits, text).toEqual(expect.arrayContaining(["transformer-2017", "H07"]));
    }
    expect(searchKnowledge(paperQuestions[2]!).map((hit) => hit.entry.id)).toEqual(["H07"]);
    const arabic = ask(paperQuestions[2]!, "ar");
    expect(arabic.knowledgeEntryIds).toEqual(["H07"]);
    expect(arabic.text).toContain("ترانسفورمر");
    expect(arabic.text).toContain("https://research.google/pubs/attention-is-all-you-need/");
    const english = searchKnowledge(paperQuestions[0]!);
    expect(english[0]?.entry.id).toBe("transformer-2017");
    const rules = ask(paperQuestions[0]!, "en");
    expect(rules.knowledgeEntryIds).toEqual(["H07"]);
    expect(rules.text).toContain("Attention Is All You Need");
    expect(rules.text).toContain("https://research.google/pubs/attention-is-all-you-need/");
    const retrieved = generation3.respond({
      message: paperQuestions[0]!,
      locale: "en",
      recentMessages: [],
    });
    expect(retrieved.knowledgeEntryIds[0]).toBe("transformer-2017");
    expect(retrieved.text).toContain("Attention Is All You Need");
    expect(retrieved.text).toContain("https://arxiv.org/abs/1706.03762");
  });

  it("shows the Hassaniya gap instead of inventing a translation", () => {
    const reply = ask("What is AlphaFold 2 used for?", "mey");
    expect(reply.knowledgeEntryIds).toEqual(["H08"]);
    expect(reply.text).toContain(HASSANIYA_GAP);
    expect(reply.text).toContain("CASP14");
    expect(reply.text).not.toContain(museumRecord("H08")!.i18n.ar.summary);
  });

  it("keeps a bare follow-up on the original rule and leaves fiction in generation 5", () => {
    expect(ask("why", "en").text).toContain("NO PREVIOUS TOPIC");
    expect(ask("help", "en").text).toContain("Turing");
    expect(searchKnowledge("quantum blockchain")).toEqual([]);
    const future = generation5.respond({
      message: "What might underwater data centers look like in 2032?",
      locale: "en",
      recentMessages: [],
    });
    expect(future.coverage).toBe("partial");
    expect(future.knowledgeEntryIds).toContain("F01");
    expect(future.sections?.find((section) => section.kind === "fact")?.body).toContain("not a documented achievement");
    expect(future.sections?.find((section) => section.kind === "scenario")?.body).toContain("fiction");
    const templates = generation2.respond({
      message: "Why did the iPhone change mobile phones?",
      locale: "en",
      recentMessages: [],
    });
    expect(templates.generation).toBe(2);
    expect(templates.knowledgeEntryIds).toEqual(["H05"]);
    expect(templates.text).toContain("https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/");
  });
});
