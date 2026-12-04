import { line } from "../i18n/line.ts";
import { isCarryForward, namesDistinctEntry } from "./context.ts";
import { citeSources, fictionLabel, isFictional } from "../knowledge/epistemic.ts";
import type { KnowledgeEntry, ScoredEntry } from "../knowledge/schema.ts";
import { getKnowledgeEntry, namedEntries, searchKnowledge } from "../knowledge/search.ts";
import { entryDisplayTitle, entryField } from "../knowledge/view.ts";
import type { Locale } from "./types.ts";
import { hasPhrase, normalizeMessage } from "./text.ts";

export type WorkflowKind = "tour" | "plan" | "connections";

export interface WorkflowStep {
  name: string;
  detail: string;
}

export interface WorkflowResult {
  kind: WorkflowKind;
  steps: WorkflowStep[];
  entryIds: string[];
  text: string;
  coverage: "grounded" | "partial" | "not_found";
}

export const defaultTourIds = [
  "eniac",
  "turing-1950",
  "eliza",
  "arpanet",
  "penicillin",
  "transformer-2017",
] as const;

const workflowLimit =
  "This workflow used only the local knowledge base. It did not browse the web, call an external tool, or run another agent.";

function workflowLimitText(locale: Locale): string {
  return line(
    locale,
    workflowLimit,
    "Ce parcours n’a utilisé que la base de connaissances locale. Il n’a pas parcouru le web, appelé un outil externe, ni lancé un autre agent.",
    "استخدم هذا المسار قاعدة المعرفة المحلية فقط. لم يتصفح الويب، ولم يستدعِ أداة خارجية، ولم يشغّل وكيلًا آخر.",
    "هاذ الخدمة استعملت غير المعرفة اللي في الجهاز. ما فتحتش الويب، وما عيطاتش لأداة برا، وما شغلاتش وكيل آخر.",
  );
}

function kindLabel(locale: Locale, kind: WorkflowKind): string {
  if (kind === "tour") return line(locale, "tour", "visite", "جولة", "جولة");
  if (kind === "plan") return line(locale, "plan", "plan", "خطة", "خطة");
  return line(locale, "connections", "liaisons", "صلات", "ربط");
}

function categoryLabel(locale: Locale, category: KnowledgeEntry["category"]): string {
  return line(
    locale,
    category,
    category === "computing"
      ? "informatique"
      : category === "ai"
        ? "ia"
        : category === "medicine"
          ? "médecine"
          : category === "communication"
            ? "communication"
            : category === "biology"
              ? "biologie"
              : "robotique",
    category === "computing"
      ? "حوسبة"
      : category === "ai"
        ? "ذكاء اصطناعي"
        : category === "medicine"
          ? "طب"
          : category === "communication"
            ? "اتصال"
            : category === "biology"
              ? "أحياء"
              : "روبوتات",
    category === "computing"
      ? "حوسبة"
      : category === "ai"
        ? "ذكاء اصطناعي"
        : category === "medicine"
          ? "طب"
          : category === "communication"
            ? "اتصال"
            : category === "biology"
              ? "أحياء"
              : "روبو",
  );
}

function stepName(locale: Locale, name: "Classify" | "Retrieve" | "Connect" | "Compose"): string {
  if (name === "Classify") return line(locale, "Classify", "Classer", "تصنيف", "نصنّف");
  if (name === "Retrieve") return line(locale, "Retrieve", "Retrouver", "استرجاع", "نلقاو");
  if (name === "Connect") return line(locale, "Connect", "Relier", "ربط", "نربطو");
  return line(locale, "Compose", "Composer", "صياغة", "نركّبو");
}

export function runWorkflow(
  message: string,
  recentEntryId: string | null,
  locale: Locale = "en",
  semanticHits?: readonly ScoredEntry[],
): WorkflowResult {
  const normalized = normalizeMessage(message);
  const kind = classifyWorkflow(normalized);
  if (kind !== "tour" && kind !== "plan") {
    const compared = comparisonWorkflow(message, locale);
    if (compared) return compared;
  }
  const searched = searchKnowledge(message);
  const remembered = recentEntryId ? getKnowledgeEntry(recentEntryId) : undefined;
  const carried = Boolean(remembered && isCarryForward(message) && !namesDistinctEntry(message, remembered));
  const semanticAnchor = searched.length === 0 && !carried ? semanticHits?.[0]?.entry : undefined;
  const searchedAnchor = searched[0]?.entry ?? semanticAnchor;
  const anchor = carried ? remembered : searchedAnchor;

  if (!anchor && kind === "tour" && !namesAMissingTopic(normalized)) {
    const entries = resolveIds(defaultTourIds);
    return {
      kind,
      steps: [
        {
          name: stepName(locale, "Classify"),
          detail: line(
            locale,
            "The message was classified as a museum tour, and it did not name an entry.",
            "Le message a été classé comme une visite du musée, et il ne nommait pas de fiche.",
            "صُنفت الرسالة جولة في المتحف، ولم تسمِّ مدخلًا.",
            "الكلام تصنف جولة في المتحف، وما سمى حتى بطاقة.",
          ),
        },
        {
          name: stepName(locale, "Retrieve"),
          detail: line(
            locale,
            `Search matched no entry. The fixed default path was loaded: ${entries.map((entry) => entry.id).join(", ")}.`,
            `La recherche n’a trouvé aucune fiche. Le parcours fixe par défaut a été chargé : ${entries.map((entry) => entry.id).join(", ")}.`,
            `لم يطابق البحث أي مدخل. حُمّل المسار الثابت الافتراضي: ${entries.map((entry) => entry.id).join(", ")}.`,
            `البحث ما لقى حتى بطاقة. تحمل المسار الثابت: ${entries.map((entry) => entry.id).join(", ")}.`,
          ),
        },
        {
          name: stepName(locale, "Connect"),
          detail: line(
            locale,
            "The default path is a fixed list of existing records. It is not a relatedEntryIds walk.",
            "Le parcours par défaut est une liste fixe de fiches existantes. Ce n’est pas un parcours des relatedEntryIds.",
            "المسار الافتراضي قائمة ثابتة من السجلات الموجودة. ليس سيرًا على relatedEntryIds.",
            "المسار الافتراضي قائمة ثابتة من البطاقات الكاينة. ما هوش مشي على relatedEntryIds.",
          ),
        },
        {
          name: stepName(locale, "Compose"),
          detail: line(
            locale,
            "Each stop uses that record's summary, year, and category.",
            "Chaque arrêt utilise le résumé, l’année et la catégorie de cette fiche.",
            "كل محطة تستعمل ملخص ذلك السجل وسنته وفئته.",
            "كل وقفة تستعمل ملخص البطاقة والعام والنوع.",
          ),
        },
      ],
      entryIds: entries.map((entry) => entry.id),
      text: `${defaultTourText(entries, locale)} ${workflowLimitText(locale)}`,
      coverage: "grounded",
    };
  }

  if (!anchor) {
    return {
      kind,
      steps: [
        {
          name: stepName(locale, "Classify"),
          detail: line(
            locale,
            `The message was classified as a ${kind} workflow.`,
            `Le message a été classé comme un parcours de type ${kindLabel(locale, kind)}.`,
            `صُنفت الرسالة مسارًا من نوع ${kindLabel(locale, kind)}.`,
            `الكلام تصنف خدمة من نوع ${kindLabel(locale, kind)}.`,
          ),
        },
        {
          name: stepName(locale, "Retrieve"),
          detail: line(
            locale,
            "Search matched no reviewed entry, so no tour, plan, or connection was composed.",
            "La recherche n’a trouvé aucune fiche relue, donc aucune visite, aucun plan et aucune liaison n’ont été composés.",
            "لم يطابق البحث أي مدخل مراجع، لذلك لم تُصغَ جولة ولا خطة ولا صلة.",
            "البحث ما لقى حتى بطاقة متراجعة، لهاذا ما تركيباتش جولة ولا خطة ولا ربط.",
          ),
        },
      ],
      entryIds: [],
      text: `${line(
        locale,
        "I don't have enough verified information in the offline knowledge base to run that workflow. Name an entry such as ELIZA, the transistor, penicillin, or the World Wide Web.",
        "Je n’ai pas assez d’information vérifiée dans la base hors ligne pour faire ce parcours. Nommez une fiche comme ELIZA, le transistor, la pénicilline ou le World Wide Web.",
        "ليس لدي معلومات موثقة كافية في قاعدة المعرفة غير المتصلة لتشغيل هذا المسار. سمِّ مدخلًا مثل ELIZA أو الترانزستور أو البنسلين أو World Wide Web.",
        "ما عنديش معلومات متثبتة كافي في القاعدة اللي في الجهاز باش ندير هاذ الخدمة. سمي بطاقة كيما ELIZA ولا الترانزستور ولا البنسلين ولا World Wide Web.",
      )} ${workflowLimitText(locale)}`,
      coverage: "not_found",
    };
  }

  const related = relatedEntries(anchor);
  const selected =
    kind === "plan" ? uniqueEntries([anchor, ...related.slice(0, 1)]) : uniqueEntries([anchor, ...related]);
  const ordered = kind === "tour" ? [...selected].sort(byYear) : selected;
  const ids = ordered.map((entry) => entry.id).join(", ");
  const relatedIds = related.map((entry) => entry.id).join(", ");
  const matchedEnglish = `Search ${searchedAnchor ? "matched" : "used the previous entry"} “${anchor.title}” (${anchor.id}).`;
  const connectEnglish =
    related.length > 0
      ? `Read relatedEntryIds on ${anchor.id}: ${relatedIds}.`
      : `${anchor.id} lists no related entries, so the chain stops at that record.`;
  const steps: WorkflowStep[] = [
    {
      name: stepName(locale, "Classify"),
      detail: line(
        locale,
        `The message was classified as a ${kind} workflow.`,
        `Le message a été classé comme un parcours de type ${kindLabel(locale, kind)}.`,
        `صُنفت الرسالة مسارًا من نوع ${kindLabel(locale, kind)}.`,
        `الكلام تصنف خدمة من نوع ${kindLabel(locale, kind)}.`,
      ),
    },
    {
      name: stepName(locale, "Retrieve"),
      detail: line(
        locale,
        matchedEnglish,
        searchedAnchor
          ? `La recherche a trouvé « ${entryDisplayTitle(anchor, locale)} » (${anchor.id}).`
          : `La recherche a utilisé la fiche précédente « ${entryDisplayTitle(anchor, locale)} » (${anchor.id}).`,
        searchedAnchor
          ? `طابق البحث «${entryDisplayTitle(anchor, locale)}» (${anchor.id}).`
          : `استعمل البحث المدخل السابق «${entryDisplayTitle(anchor, locale)}» (${anchor.id}).`,
        searchedAnchor
          ? `البحث لقى «${entryDisplayTitle(anchor, locale)}» (${anchor.id}).`
          : `البحث استعمل البطاقة اللي فاتت «${entryDisplayTitle(anchor, locale)}» (${anchor.id}).`,
      ),
    },
    {
      name: stepName(locale, "Connect"),
      detail: line(
        locale,
        connectEnglish,
        related.length > 0
          ? `Lecture des relatedEntryIds de ${anchor.id} : ${relatedIds}.`
          : `${anchor.id} ne liste aucune fiche liée, donc la chaîne s’arrête à cette fiche.`,
        related.length > 0
          ? `قراءة relatedEntryIds في ${anchor.id}: ${relatedIds}.`
          : `${anchor.id} لا يسرد مدخلات مرتبطة، لذلك تتوقف السلسلة عند هذا السجل.`,
        related.length > 0
          ? `قراية relatedEntryIds في ${anchor.id}: ${relatedIds}.`
          : `${anchor.id} ما فيه حتى بطاقة مربوطة، لهاذا السلسلة توقف هنا.`,
      ),
    },
    {
      name: stepName(locale, "Compose"),
      detail: line(
        locale,
        `The result uses only these local records: ${ids}.`,
        `Le résultat n’utilise que ces fiches locales : ${ids}.`,
        `النتيجة تستعمل هذه السجلات المحلية فقط: ${ids}.`,
        `النتيجة تستعمل غير هاذ البطاقات المحلية: ${ids}.`,
      ),
    },
  ];

  const body =
    kind === "plan"
      ? learningPlanText(anchor, related[0], locale)
      : kind === "tour"
        ? personalizedTourText(ordered, locale)
        : connectionText(anchor, related, locale);

  return {
    kind,
    steps,
    entryIds: ordered.map((entry) => entry.id),
    text: `${body} ${workflowLimitText(locale)}`,
    coverage: ordered.some((entry) => isFictional(entry)) ? "partial" : "grounded",
  };
}

const tourWords = new Set([
  "a",
  "an",
  "the",
  "me",
  "my",
  "please",
  "about",
  "for",
  "of",
  "this",
  "make",
  "create",
  "give",
  "show",
  "build",
  "plan",
  "museum",
  "tour",
  "guide",
  "visit",
  "visite",
  "une",
  "un",
  "le",
  "la",
  "les",
  "du",
  "de",
  "des",
  "sur",
  "pour",
  "moi",
  "musée",
  "musee",
  "parcours",
  "planifier",
  "جولة",
  "في",
  "متحف",
  "زيارة",
  "عن",
  "لي",
  "من",
  "وريني",
]);

function namesAMissingTopic(normalized: string): boolean {
  return normalized.split(" ").some((word) => !tourWords.has(word));
}

function classifyWorkflow(normalized: string): WorkflowKind {
  if (
    hasPhrase(normalized, "tour") ||
    hasPhrase(normalized, "museum") ||
    hasPhrase(normalized, "guide") ||
    hasPhrase(normalized, "visit") ||
    hasPhrase(normalized, "visite") ||
    hasPhrase(normalized, "musée") ||
    hasPhrase(normalized, "musee") ||
    hasPhrase(normalized, "جولة") ||
    hasPhrase(normalized, "متحف") ||
    hasPhrase(normalized, "زيارة")
  ) {
    return "tour";
  }
  if (
    hasPhrase(normalized, "learning plan") ||
    hasPhrase(normalized, "learn") ||
    hasPhrase(normalized, "study") ||
    hasPhrase(normalized, "plan") ||
    hasPhrase(normalized, "apprendre") ||
    hasPhrase(normalized, "étudier") ||
    hasPhrase(normalized, "etudier") ||
    hasPhrase(normalized, "تعلم") ||
    hasPhrase(normalized, "خطة") ||
    hasPhrase(normalized, "اقرا")
  ) {
    return "plan";
  }
  if (
    hasPhrase(normalized, "connect") ||
    hasPhrase(normalized, "related") ||
    hasPhrase(normalized, "relationship") ||
    hasPhrase(normalized, "link") ||
    hasPhrase(normalized, "relier") ||
    hasPhrase(normalized, "relie") ||
    hasPhrase(normalized, "اربط") ||
    hasPhrase(normalized, "اربطو")
  ) {
    return "connections";
  }
  return "connections";
}

function asksToCompare(normalized: string): boolean {
  return [
    "difference",
    "compare",
    "compared",
    "comparing",
    "versus",
    "vs",
    "différence",
    "comparer",
    "comparaison",
    "قارن",
    "الفرق",
    "مقارنة",
    "evolve",
    "evolved",
    "evolution",
    "évolution",
    "évoluer",
    "تطور",
  ].some((phrase) => hasPhrase(normalized, phrase));
}

function asksChronology(normalized: string): boolean {
  return ["evolve", "evolved", "evolution", "évolution", "évoluer", "تطور"].some((phrase) =>
    hasPhrase(normalized, phrase),
  );
}

function comparisonWorkflow(message: string, locale: Locale): WorkflowResult | null {
  const normalized = normalizeMessage(message);
  if (!asksToCompare(normalized)) return null;
  const pair = namedEntries(message, 2);
  const [left, right] = pair;
  if (!left || !right) return null;
  const ordered = [left, right].sort(byYear);
  const earlier = ordered[0];
  const later = ordered[1];
  if (!earlier || !later) return null;
  const chronology = asksChronology(normalized);
  const intro = chronology ? `${chronologyIntro(locale)} ` : "";
  const body = `${intro}${recordSide(earlier, locale)} ${recordSide(later, locale)} ${relationshipSentence(earlier, later, locale)}`;
  const ids = ordered.map((entry) => entry.id).join(", ");
  return {
    kind: "connections",
    steps: [
      {
        name: stepName(locale, "Classify"),
        detail: line(
          locale,
          chronology
            ? "The message asks how two named records relate across the years stored on them."
            : "The message asks for a comparison of two named records.",
          chronology
            ? "Le message demande comment deux fiches nommées se situent selon les années stockées."
            : "Le message demande une comparaison de deux fiches nommées.",
          chronology
            ? "الرسالة تسأل كيف يتعلق سجلان مسميان عبر السنوات المخزنة عليهما."
            : "الرسالة تطلب مقارنة بين سجلين مسميين.",
          chronology
            ? "الكلام يسأل كيفاش بطاقتين مسميين يتوضعو حسب السنين المتخزنة."
            : "الكلام يطلب مقارنة بين بطاقتين مسميين.",
        ),
      },
      {
        name: stepName(locale, "Retrieve"),
        detail: line(
          locale,
          `Both named records were retrieved: ${ids}.`,
          `Les deux fiches nommées ont été retrouvées : ${ids}.`,
          `استُرجع السجلان المسميان: ${ids}.`,
          `البطاقتين المسميين تلاقو: ${ids}.`,
        ),
      },
      {
        name: stepName(locale, "Connect"),
        detail: line(
          locale,
          "The two records are shown together. A stored link is quoted only when one record lists the other, and that link is not treated as proof of a wider historical relationship.",
          "Les deux fiches sont présentées ensemble. Un lien stocké n’est cité que lorsqu’une fiche liste l’autre, et ce lien n’est pas traité comme la preuve d’une relation historique plus large.",
          "يُعرض السجلان معًا. يُقتبس الرابط المخزن فقط عندما يسرد أحد السجلين الآخر، ولا يُعامل ذلك الرابط كدليل على علاقة تاريخية أوسع.",
          "البطاقتين يتعرضو مع بعض. الربط المتخزن يتقال غير إلا بطاقة تذكر الأخرى، وهاذ الربط ما يتخاذلش دليل على علاقة تاريخية أوسع.",
        ),
      },
      {
        name: stepName(locale, "Compose"),
        detail: line(
          locale,
          `The result uses only these local records: ${ids}.`,
          `Le résultat n’utilise que ces fiches locales : ${ids}.`,
          `النتيجة تستعمل هذه السجلات المحلية فقط: ${ids}.`,
          `النتيجة تستعمل غير هاذ البطاقات المحلية: ${ids}.`,
        ),
      },
    ],
    entryIds: ordered.map((entry) => entry.id),
    text: `${body} ${workflowLimitText(locale)}`,
    coverage: ordered.some((entry) => isFictional(entry)) ? "partial" : "grounded",
  };
}

function chronologyIntro(locale: Locale): string {
  return line(
    locale,
    "The years below are the years stored on each record, listed from earlier to later. That order is not a claim that the earlier record caused the later one.",
    "Les années ci-dessous sont les années stockées sur chaque fiche, de la plus ancienne à la plus récente. Cet ordre ne dit pas que la fiche ancienne a causé la fiche récente.",
    "السنوات أدناه هي السنوات المخزنة على كل سجل، من الأقدم إلى الأحدث. هذا الترتيب ليس ادعاءً بأن السجل الأقدم سبّب السجل الأحدث.",
    "السنين اللي تحت هي السنين المتخزنة على كل بطاقة، من القدام للجديد. هاذ الترتيب ما يقولش إن البطاقة القديمة هي اللي سببت الجديدة.",
  );
}

function recordSide(entry: KnowledgeEntry, locale: Locale): string {
  const notice = isFictional(entry) ? `${fictionLabel(locale)} ` : "";
  if (locale === "en") {
    return `${notice}${entry.title} (${entry.yearLabel}, ${entry.category}): ${entry.summary} ${citeSources(entry, locale)}`;
  }
  const title = entryDisplayTitle(entry, locale);
  const summary = entryField(entry, locale, "summary");
  return `${notice}${title} (${entry.yearLabel}, ${categoryLabel(locale, entry.category)}): ${summary} ${citeSources(entry, locale)}`;
}

function relationshipSentence(earlier: KnowledgeEntry, later: KnowledgeEntry, locale: Locale): string {
  const owned = earlier.relatedEntryIds.includes(later.id)
    ? { owner: earlier, other: later }
    : later.relatedEntryIds.includes(earlier.id)
      ? { owner: later, other: earlier }
      : undefined;
  if (!owned) {
    return line(
      locale,
      "These two local records have no stored link between them. Setting their summaries side by side does not create a historical relationship.",
      "Ces deux fiches locales n’ont pas de lien stocké entre elles. Mettre leurs résumés côte à côte ne crée pas de relation historique.",
      "هذان السجلان المحليان ليس بينهما رابط مخزن. وضع الملخصين جنبًا إلى جنب لا ينشئ علاقة تاريخية.",
      "هاذ البطاقتين المحليين ما بينهمش ربط متخزن. حط الملخصين حد بعض ما يصايبش علاقة تاريخية.",
    );
  }
  const limit = line(
    locale,
    "A stored link records only the relationship written on that record. It does not prove a wider historical relationship.",
    "Un lien stocké n’enregistre que la relation écrite sur cette fiche. Il ne prouve pas une relation historique plus large.",
    "الرابط المخزن يسجل فقط العلاقة المكتوبة على ذلك السجل. وهو لا يثبت علاقة تاريخية أوسع.",
    "الربط المتخزن يسجل غير العلاقة المكتوبة على البطاقة. ما يثبتش علاقة تاريخية أوسع.",
  );
  return `${linkSentence(owned.owner, owned.other, locale)} ${limit}`;
}

function relatedEntries(entry: KnowledgeEntry): KnowledgeEntry[] {
  return entry.relatedEntryIds.flatMap((id) => {
    const related = getKnowledgeEntry(id);
    return related ? [related] : [];
  });
}

function resolveIds(ids: readonly string[]): KnowledgeEntry[] {
  return ids.flatMap((id) => {
    const entry = getKnowledgeEntry(id);
    return entry ? [entry] : [];
  });
}

function uniqueEntries(entries: readonly KnowledgeEntry[]): KnowledgeEntry[] {
  const seen = new Set<string>();
  const result: KnowledgeEntry[] = [];
  for (const entry of entries) {
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    result.push(entry);
  }
  return result;
}

function byYear(left: KnowledgeEntry, right: KnowledgeEntry): number {
  return left.year - right.year || left.id.localeCompare(right.id);
}

function stopLine(entry: KnowledgeEntry, index: number, locale: Locale): string {
  const marker = isFictional(entry)
    ? line(
        locale,
        "Fictional museum scenario. ",
        "Scénario fictif du musée. ",
        "سيناريو خيالي في المتحف. ",
        "سيناريو متخيل في المتحف. ",
      )
    : "";
  if (locale === "en") {
    return `${marker}Stop ${index + 1}: ${entry.title} (${entry.yearLabel}, ${entry.category}). ${entry.summary}`;
  }
  const title = entryDisplayTitle(entry, locale);
  const summary = entryField(entry, locale, "summary");
  const category = categoryLabel(locale, entry.category);
  return line(
    locale,
    `${marker}Stop ${index + 1}: ${entry.title} (${entry.yearLabel}, ${entry.category}). ${entry.summary}`,
    `${marker}Arrêt ${index + 1} : ${title} (${entry.yearLabel}, ${category}). ${summary}`,
    `${marker}المحطة ${index + 1}: ${title} (${entry.yearLabel}، ${category}). ${summary}`,
    `${marker}الوقفة ${index + 1}: ${title} (${entry.yearLabel}، ${category}). ${summary}`,
  );
}

function defaultTourText(entries: readonly KnowledgeEntry[], locale: Locale = "en"): string {
  const stops = entries.map((entry, index) => stopLine(entry, index, locale)).join(" ");
  if (locale === "en") {
    return `No entry was named, so this is the fixed default museum path, not a personalized chain. ${stops}`;
  }
  return line(
    locale,
    `No entry was named, so this is the fixed default museum path, not a personalized chain. ${stops}`,
    `Aucune fiche n’a été nommée, donc ceci est le parcours fixe du musée, pas une chaîne personnalisée. ${stops}`,
    `لم يُسمَّ مدخل، لذلك هذا هو مسار المتحف الثابت، لا سلسلة مخصصة. ${stops}`,
    `ما تسمات حتى بطاقة، لهاذا هذا هو مسار المتحف الثابت، ما هيش سلسلة على حسابك. ${stops}`,
  );
}

function personalizedTourText(entries: readonly KnowledgeEntry[], locale: Locale = "en"): string {
  const stops = entries.map((entry, index) => stopLine(entry, index, locale)).join(" ");
  if (locale === "en") {
    return `This tour starts from the matched entry and follows only the related records stored with it, in year order. ${stops}`;
  }
  return line(
    locale,
    `This tour starts from the matched entry and follows only the related records stored with it, in year order. ${stops}`,
    `Cette visite part de la fiche trouvée et ne suit que les fiches liées enregistrées avec elle, par année. ${stops}`,
    `تبدأ هذه الجولة من المدخل المطابق وتتبع فقط السجلات المرتبطة المخزنة معه، حسب السنة. ${stops}`,
    `هاذ الجولة تبدا من البطاقة اللي لقيناها وتتبع غير البطاقات المربوطة معاها، بالعام. ${stops}`,
  );
}

function connectionText(
  anchor: KnowledgeEntry,
  related: readonly KnowledgeEntry[],
  locale: Locale = "en",
): string {
  if (related.length === 0) {
    return line(
      locale,
      `${anchor.title} has no relatedEntryIds. There is no stored connection to follow.`,
      `${entryDisplayTitle(anchor, locale)} n’a pas de relatedEntryIds. Il n’y a pas de liaison enregistrée à suivre.`,
      `${entryDisplayTitle(anchor, locale)} ليس له relatedEntryIds. لا توجد صلة مخزنة لتتبعها.`,
      `${entryDisplayTitle(anchor, locale)} ما عندو relatedEntryIds. ما كاين حتى ربط متخزن نتبعوه.`,
    );
  }
  return related.map((entry) => linkSentence(anchor, entry, locale)).join(" ");
}

function linkSentence(anchor: KnowledgeEntry, entry: KnowledgeEntry, locale: Locale): string {
  const link = anchor.links?.find((item) => item.id === entry.id);
  const anchorTitle = locale === "en" ? anchor.title : entryDisplayTitle(anchor, locale);
  const title = locale === "en" ? entry.title : entryDisplayTitle(entry, locale);
  if (isFictional(entry)) {
    return line(
      locale,
      `${fictionLabel(locale, title)} ${anchor.title} has a narrative link to ${entry.title} (${entry.yearLabel}). That link is not evidence that the scenario happened.`,
      `${fictionLabel(locale, title)} ${anchorTitle} a un lien narratif vers ${title} (${entry.yearLabel}). Ce lien n’est pas une preuve que le scénario a eu lieu.`,
      `${fictionLabel(locale, title)} لدى ${anchorTitle} صلة سردية إلى ${title} (${entry.yearLabel}). هذه الصلة ليست دليلًا على أن السيناريو وقع.`,
      `${fictionLabel(locale, title)} ${anchorTitle} عندو ربط حكاية مع ${title} (${entry.yearLabel}). هاذ الربط ما هوش دليل إن السيناريو صار.`,
    );
  }
  if (link?.relation === "contribution_documentee") {
    return line(
      locale,
      `${anchor.title} records a documented contribution to ${entry.title}.`,
      `${anchorTitle} enregistre une contribution documentée vers ${title}.`,
      `${anchorTitle} يسجل مساهمة موثقة نحو ${title}.`,
      `${anchorTitle} يسجل مساهمة متثبتة مع ${title}.`,
    );
  }
  if (link) {
    return line(
      locale,
      `${anchor.title} records a narrative link to ${entry.title}, not a demonstrated cause.`,
      `${anchorTitle} enregistre un lien narratif vers ${title}, pas une cause démontrée.`,
      `${anchorTitle} يسجل صلة سردية إلى ${title}، وليست سببًا مثبتًا.`,
      `${anchorTitle} يسجل ربط حكاية مع ${title}، ما هيش سبب متبت.`,
    );
  }
  return line(
    locale,
    `${anchor.title} lists ${entry.title} (${entry.yearLabel}, ${entry.category}). The reason recorded here is that related link, not a new inference.`,
    `${anchorTitle} liste ${title} (${entry.yearLabel}, ${categoryLabel(locale, entry.category)}). La raison enregistrée ici est ce lien, pas une nouvelle inférence.`,
    `${anchorTitle} يسرد ${title} (${entry.yearLabel}، ${categoryLabel(locale, entry.category)}). السبب المسجل هنا هو ذلك الرابط، لا استنتاج جديد.`,
    `${anchorTitle} يذكر ${title} (${entry.yearLabel}، ${categoryLabel(locale, entry.category)}). السبب المتسجل هنا هو هاذ الربط، ما هوش استنتاج جديد.`,
  );
}

function learningPlanText(
  anchor: KnowledgeEntry,
  related: KnowledgeEntry | undefined,
  locale: Locale = "en",
): string {
  if (locale === "en") {
    const relatedStep = related
      ? `${isFictional(related) ? `${fictionLabel("en", related.title)} ` : ""}Then open the related record ${related.title} and read this summary: ${related.summary}${isFictional(related) ? " This related record is not evidence that the scenario happened." : ""}`
      : "The anchor lists no related entry, so the plan does not add another record.";
    return `Learning plan for ${anchor.title}. First, read the summary: ${anchor.summary} Second, read the context: ${anchor.historicalContext} Third, read why it matters: ${anchor.whyItMatters} ${relatedStep}`;
  }
  const title = entryDisplayTitle(anchor, locale);
  const summary = entryField(anchor, locale, "summary");
  const context = entryField(anchor, locale, "historicalContext");
  const why = entryField(anchor, locale, "whyItMatters");
  const relatedTitle = related ? entryDisplayTitle(related, locale) : "";
  const relatedSummary = related ? entryField(related, locale, "summary") : "";
  const relatedFiction = related && isFictional(related) ? `${fictionLabel(locale, relatedTitle)} ` : "";
  const relatedStep = related
    ? line(
        locale,
        "",
        `${relatedFiction}Ensuite, ouvrez la fiche liée ${relatedTitle} et lisez ce résumé : ${relatedSummary}${isFictional(related) ? " Cette fiche liée n’est pas une preuve que le scénario a eu lieu." : ""}`,
        `${relatedFiction}ثم افتح السجل المرتبط ${relatedTitle} واقرأ هذا الملخص: ${relatedSummary}${isFictional(related) ? " هذا السجل المرتبط ليس دليلًا على أن السيناريو وقع." : ""}`,
        `${relatedFiction}ومن بعد حل البطاقة المربوطة ${relatedTitle} واقرا هاذ الملخص: ${relatedSummary}${isFictional(related) ? " هاذ البطاقة المربوطة ما هيش دليل إن السيناريو صار." : ""}`,
      )
    : line(
        locale,
        "",
        "La fiche de départ ne liste aucune fiche liée, donc le plan n’ajoute pas d’autre fiche.",
        "المدخل الأساسي لا يسرد مدخلًا مرتبطًا، لذلك لا تضيف الخطة سجلًا آخر.",
        "البطاقة الأولى ما فيها حتى بطاقة مربوطة، لهاذا الخطة ما تزيدش بطاقة أخرى.",
      );
  return line(
    locale,
    "",
    `Plan d’apprentissage pour ${title}. D’abord, lisez le résumé : ${summary} Ensuite, lisez le contexte : ${context} Puis, lisez pourquoi cela compte : ${why} ${relatedStep}`,
    `خطة تعلم لـ ${title}. أولًا، اقرأ الملخص: ${summary} ثانيًا، اقرأ السياق: ${context} ثالثًا، اقرأ سبب الأهمية: ${why} ${relatedStep}`,
    `خطة تعلم لـ ${title}. الأول، اقرا الملخص: ${summary} الثاني، اقرا السياق: ${context} الثالث، اقرا علاش يهم: ${why} ${relatedStep}`,
  );
}
