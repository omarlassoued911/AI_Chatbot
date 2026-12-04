import { hasPhrase, normalizeMessage } from "../engines/text.ts";
import type { EngineResponse, Locale } from "../engines/types.ts";
import { line } from "../i18n/line.ts";
import { citeSources, fictionLabel, isFictional } from "./epistemic.ts";
import { isMuseumId } from "./museum.ts";
import { searchKnowledge } from "./search.ts";
import type { KnowledgeEntry } from "./schema.ts";
import { entryDisplayTitle, entryField } from "./view.ts";

function isComparison(normalized: string): boolean {
  return (
    hasPhrase(normalized, "compare") ||
    hasPhrase(normalized, "difference") ||
    hasPhrase(normalized, "différence") ||
    hasPhrase(normalized, "versus") ||
    hasPhrase(normalized, "vs") ||
    normalized.includes("قارن") ||
    normalized.includes("الفرق")
  );
}

function paragraph(entry: KnowledgeEntry, locale: Locale): string {
  const title = entryDisplayTitle(entry, locale);
  const summary = entryField(entry, locale, "summary");
  const label = isFictional(entry) ? `${fictionLabel(locale)} ` : "";
  return `${label}${title} (${entry.yearLabel}). ${summary} ${citeSources(entry, locale)}`;
}

export function storedExample(entry: KnowledgeEntry, locale: Locale): string {
  const summary = entryField(entry, locale, "summary").trim();
  const impact = entryField(entry, locale, "impact").trim();
  const why = entryField(entry, locale, "whyItMatters").trim();
  const extra = impact && impact !== summary ? impact : why && why !== summary ? why : "";
  if (!extra) {
    return line(
      locale,
      `The stored record does not include a separate example. ${summary}`,
      `La fiche enregistrée ne contient pas d’exemple distinct. ${summary}`,
      `السجل المخزن لا يتضمن مثالًا منفصلًا. ${summary}`,
      `البطاقة المخزنة ما فيهاش مثال وحدو. ${summary}`,
    );
  }
  return line(
    locale,
    `Stored detail from the record: ${extra}`,
    `Détail enregistré dans la fiche : ${extra}`,
    `تفصيل مخزن في السجل: ${extra}`,
    `تفصيل مخزن في البطاقة: ${extra}`,
  );
}

export function recordContinuation(
  entry: KnowledgeEntry,
  locale: Locale,
  generation: 1 | 2,
  kind: "repeat" | "importance" | "example" | "more",
): EngineResponse {
  const title = entryDisplayTitle(entry, locale);
  const summary = entryField(entry, locale, "summary");
  const why = entryField(entry, locale, "whyItMatters").trim();
  const notice = isFictional(entry) ? `${fictionLabel(locale)} ` : "";
  const detail =
    kind === "example"
      ? storedExample(entry, locale)
      : kind === "importance" && why && why !== summary.trim()
        ? why
        : summary;
  const lead =
    generation === 1
      ? line(
          locale,
          `RULE MATCH: REPEAT. PREVIOUS TOPIC: ${title}. I am repeating the stored record.`,
          `RÈGLE RECONNUE : RÉPÉTITION. SUJET PRÉCÉDENT : ${title}. Je répète la fiche enregistrée.`,
          `قاعدة مطابقة: تكرار. الموضوع السابق: ${title}. أكرر السجل المخزن.`,
          `قاعدة طاحت: نعاود. الموضوع اللي فات: ${title}. نعاود البطاقة المخزنة.`,
        )
      : kind === "importance"
        ? line(
            locale,
            `I classified the intent as importance and kept the previous topic ${title}.`,
            `J’ai classé l’intention comme importance et j’ai gardé le sujet précédent ${title}.`,
            `صنفت القصد على أنه أهمية وأبقيت الموضوع السابق ${title}.`,
            `صنفت القصد أهمية وخليت الموضوع اللي فات ${title}.`,
          )
        : kind === "example"
          ? line(
              locale,
              `I classified the intent as explanation and kept the previous topic ${title}.`,
              `J’ai classé l’intention comme explication et j’ai gardé le sujet précédent ${title}.`,
              `صنفت القصد على أنه شرح وأبقيت الموضوع السابق ${title}.`,
              `صنفت القصد تفسير وخليت الموضوع اللي فات ${title}.`,
            )
          : line(
              locale,
              `Continuing the previous topic: ${title}. This template is filled from the stored record.`,
              `Suite du sujet précédent : ${title}. Ce modèle est rempli à partir de la fiche enregistrée.`,
              `متابعة الموضوع السابق: ${title}. هذا القالب مملوء من السجل المخزن.`,
              `تكملة الموضوع اللي فات: ${title}. هاذ القالب تعمر من البطاقة المخزنة.`,
            );
  const text = `${lead} ${notice}${detail} ${citeSources(entry, locale)}`;
  return {
    text,
    generation,
    knowledgeEntryIds: [entry.id],
    followUps: [],
    sections: [
      {
        heading: line(locale, "Previous topic", "Sujet précédent", "الموضوع السابق", "الموضوع اللي فات"),
        body: text,
        kind: isFictional(entry) ? "scenario" : "fact",
      },
    ],
    coverage: isFictional(entry) ? "partial" : generation === 1 ? "partial" : "grounded",
  };
}

export function museumReply(message: string, locale: Locale, generation: 1 | 2): EngineResponse | null {
  const normalized = normalizeMessage(message);
  if (!normalized) return null;
  const hits = searchKnowledge(message, 3).filter((hit) => isMuseumId(hit.entry.id));
  if (hits.length === 0) return null;
  const selected = isComparison(normalized) && hits.length >= 2 ? hits.slice(0, 2) : hits.slice(0, 1);
  const body = selected.map((hit) => paragraph(hit.entry, locale)).join(" ");
  const fictional = selected.some((hit) => isFictional(hit.entry));
  const text =
    generation === 1
      ? `${line(locale, "RULE MATCH: MUSEUM", "RÈGLE RECONNUE : MUSÉE", "قاعدة مطابقة: المتحف", "قاعدة مطابقة: المتحف")}. ${body}`
      : `${line(
          locale,
          "I classified this as a museum-record question. The sentences below are copied from the local museum database.",
          "Je classe ceci comme une question sur une fiche du musée. Les phrases ci-dessous sont copiées de la base locale du musée.",
          "صنفت هذا كسؤال عن بطاقة المتحف. الجمل أدناه منسوخة من قاعدة المتحف المحلية.",
          "صنفت هذا كسؤال على بطاقة المتحف. الجمل اللي تحت منسوخة من قاعدة المتحف المحلية.",
        )} ${body}`;
  return {
    text,
    generation,
    knowledgeEntryIds: selected.map((hit) => hit.entry.id),
    followUps: [],
    sections: [
      {
        heading: line(locale, "Museum record", "Fiche du musée", "بطاقة المتحف", "بطاقة المتحف"),
        body: text,
        kind: fictional ? "scenario" : "fact",
      },
    ],
    coverage: fictional ? "partial" : "grounded",
  };
}
