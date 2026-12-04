import type { Locale } from "../engines/types.ts";
import { line } from "../i18n/line.ts";
import type { KnowledgeEntry } from "./schema.ts";

export function isFictional(entry: KnowledgeEntry): boolean {
  return entry.epistemicStatus === "fictional_scenario";
}

/**
 * The fiction disclosure. Pass `title` when the fictional entry is not the subject of the reply (a
 * linked entry), otherwise "This is a fictional scenario" reads as if it described the real subject.
 */
export function fictionLabel(locale: Locale, title?: string): string {
  if (title) {
    return line(
      locale,
      `“${title}” is a fictional scenario in the museum timeline, not a documented achievement.`,
      `« ${title} » est un scénario fictif du musée, pas une réalisation documentée.`,
      `«${title}» سيناريو خيالي في المتحف، وليس إنجازًا موثقًا.`,
      `«${title}» سيناريو متخيل في المتحف، ما هوش حاجة متثبتة صارت.`,
    );
  }
  return line(
    locale,
    "This is a fictional scenario in the museum timeline, not a documented achievement.",
    "Ceci est un scénario fictif du musée, pas une réalisation documentée.",
    "هذا سيناريو خيالي في المتحف، وليس إنجازًا موثقًا.",
    "هذا سيناريو متخيل في المتحف، ما هوش حاجة متثبتة صارت.",
  );
}

function ltr(value: string): string {
  return `\u2066${value}\u2069`;
}

const internalKinds = new Set([
  "primary_source",
  "archival_copy",
  "primary_paper_record",
  "institutional_reference",
  "reference",
]);

function readableKind(kind: string, locale: Locale): string {
  if (kind === "primary_source") return line(locale, "Primary source", "Source primaire", "مصدر أساسي", "المصدر الأصلي");
  if (kind === "archival_copy") return line(locale, "Archival copy", "Copie d’archive", "نسخة أرشيفية", "نسخة من الأرشيف");
  if (kind === "primary_paper_record") return line(locale, "Paper record", "Notice de l’article", "سجل الورقة", "بطاقة المقال");
  if (kind === "institutional_reference") {
    return line(locale, "Institutional page", "Page institutionnelle", "صفحة مؤسسية", "صفحة الجهة");
  }
  if (kind === "reference") return line(locale, "Reference", "Référence", "مرجع", "مرجع مخزن");
  return kind;
}

function hostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function isInternalSource(source: KnowledgeEntry["sources"][number]): boolean {
  return internalKinds.has(source.title);
}

export function sourceHeading(source: KnowledgeEntry["sources"][number], locale: Locale): string {
  return isInternalSource(source) ? readableKind(source.title, locale) : source.title;
}

export function sourceDetail(source: KnowledgeEntry["sources"][number]): string {
  return isInternalSource(source) ? hostLabel(source.url) : source.publisher;
}

export function citeSources(entry: KnowledgeEntry, locale: Locale): string {
  if (entry.sources.length === 0) {
    return line(
      locale,
      "This local record does not include a source URL.",
      "Cette fiche locale n’inclut pas d’URL source.",
      "هذا السجل المحلي لا يتضمن رابط مصدر.",
      "هاذ البطاقة المحلية ما فيهاش رابط المصدر.",
    );
  }
  return entry.sources
    .map((source) => `${sourceHeading(source, locale)}. ${sourceDetail(source)}. ${ltr(source.url)}`)
    .join(" ");
}
