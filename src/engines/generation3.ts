import { line } from "../i18n/line.ts";
import { citeSources, fictionLabel, isFictional } from "../knowledge/epistemic.ts";
import { getKnowledgeEntry, searchKnowledge, suggestEntryTitles } from "../knowledge/search.ts";
import type { KnowledgeEntry } from "../knowledge/schema.ts";
import { storedExample } from "../knowledge/museumAnswer.ts";
import { entryDisplayTitle, entryField, nativeSuggestionTitle } from "../knowledge/view.ts";
import { asksForExample, isCarryForward, namesDistinctEntry, previousEntry } from "./context.ts";
import { applyLocale, boundedRecent, hasPhrase, normalizeMessage } from "./text.ts";
import type {
  ConversationTurn,
  EngineRequest,
  EngineResponse,
  EngineSection,
  Locale,
  ResponseEngine,
} from "./types.ts";

type Intent = "definition" | "explanation" | "history" | "comparison" | "importance" | "followUp";

const limit =
  "Retrieved from the bundled knowledge base. No web search was performed, and this is not a language model.";

function intentOf(normalized: string): Intent {
  if (
    hasPhrase(normalized, "compare") ||
    hasPhrase(normalized, "comparer") ||
    hasPhrase(normalized, "difference") ||
    hasPhrase(normalized, "différence") ||
    hasPhrase(normalized, "versus") ||
    hasPhrase(normalized, "vs") ||
    hasPhrase(normalized, "قارن") ||
    hasPhrase(normalized, "الفرق")
  ) {
    return "comparison";
  }
  if (
    hasPhrase(normalized, "why does") ||
    hasPhrase(normalized, "why is") ||
    hasPhrase(normalized, "why do") ||
    hasPhrase(normalized, "important") ||
    hasPhrase(normalized, "importance") ||
    hasPhrase(normalized, "matter") ||
    hasPhrase(normalized, "impact") ||
    hasPhrase(normalized, "pourquoi") ||
    hasPhrase(normalized, "لماذا") ||
    hasPhrase(normalized, "أهمية") ||
    hasPhrase(normalized, "علاش")
  ) {
    return "importance";
  }
  if (
    hasPhrase(normalized, "history") ||
    hasPhrase(normalized, "histoire") ||
    hasPhrase(normalized, "when") ||
    hasPhrase(normalized, "who") ||
    hasPhrase(normalized, "origin") ||
    hasPhrase(normalized, "تاريخ") ||
    hasPhrase(normalized, "متى")
  ) {
    return "history";
  }
  if (
    hasPhrase(normalized, "explain") ||
    hasPhrase(normalized, "explique") ||
    hasPhrase(normalized, "expliquer") ||
    hasPhrase(normalized, "how does") ||
    hasPhrase(normalized, "how did") ||
    hasPhrase(normalized, "how do") ||
    hasPhrase(normalized, "اشرح") ||
    hasPhrase(normalized, "فسر") ||
    hasPhrase(normalized, "كيفاش")
  ) {
    return "explanation";
  }
  if (
    hasPhrase(normalized, "tell me more") ||
    hasPhrase(normalized, "go on") ||
    hasPhrase(normalized, "what else") ||
    hasPhrase(normalized, "elaborate") ||
    hasPhrase(normalized, "continue") ||
    hasPhrase(normalized, "dis m en plus") ||
    hasPhrase(normalized, "المزيد") ||
    hasPhrase(normalized, "أكمل") ||
    hasPhrase(normalized, "زيد") ||
    hasPhrase(normalized, "كمل")
  ) {
    return "followUp";
  }
  return "definition";
}

function lastCitedId(messages: readonly ConversationTurn[]): string | null {
  const recent = boundedRecent(messages);
  for (let index = recent.length - 1; index >= 0; index -= 1) {
    const ids = recent[index]?.knowledgeEntryIds;
    const id = ids?.[0];
    if (id && getKnowledgeEntry(id)) return id;
  }
  return null;
}

function citation(entry: KnowledgeEntry, locale: Locale): string {
  return citeSources(entry, locale);
}

function people(entry: KnowledgeEntry): string {
  return entry.peopleOrOrganizations.join(", ");
}

function joinDistinct(parts: readonly string[]): string {
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const part of parts) {
    const value = part.trim();
    if (!value || seen.has(value)) continue;
    seen.add(value);
    kept.push(value);
  }
  return kept.join(" ");
}

function fieldText(entry: KnowledgeEntry, intent: Intent, locale: Locale): string {
  const summary = entryField(entry, locale, "summary");
  const historicalContext = entryField(entry, locale, "historicalContext");
  const whyItMatters = entryField(entry, locale, "whyItMatters");
  const impact = entryField(entry, locale, "impact");
  if (intent === "history") return historicalContext;
  if (intent === "importance") return joinDistinct([whyItMatters, impact]);
  if (intent === "explanation") return joinDistinct([summary, historicalContext]);
  if (intent === "followUp") return joinDistinct([historicalContext, impact]);
  return summary;
}

function shownTitle(entry: KnowledgeEntry, locale: Locale): string {
  return locale === "en" ? entry.title : entryDisplayTitle(entry, locale);
}

function followUps(entry: KnowledgeEntry, locale: Locale): string[] {
  const title = nativeSuggestionTitle(entry, locale);
  const prompts: string[] = [];
  if (title) {
    prompts.push(
      ...(locale === "en"
        ? [`Why does ${entry.title} matter?`, `history of ${entry.title}`]
        : [
            line(locale, "", `Pourquoi ${title} compte`, `لماذا يهم ${title}`, `علاش ${title} يهم`),
            line(locale, "", `histoire de ${title}`, `تاريخ ${title}`, `تاريخ ${title}`),
          ]),
    );
  }
  const related = entry.relatedEntryIds
    .map((id) => getKnowledgeEntry(id))
    .find((item) => item !== undefined);
  const relatedTitle = related ? nativeSuggestionTitle(related, locale) : undefined;
  if (related && relatedTitle) {
    prompts.push(
      locale === "en"
        ? `What is ${related.title}?`
        : line(locale, "", `Qu’est-ce que ${relatedTitle} ?`, `ما هو ${relatedTitle}؟`, `شن هو ${relatedTitle}؟`),
    );
  }
  if (prompts.length === 0) {
    return [
      line(locale, "Show another local record.", "Montre une autre fiche locale.", "اعرض سجلًا محليًا آخر.", "زيد"),
    ];
  }
  return prompts.slice(0, 3);
}

function limitBody(locale: Locale): string {
  return line(
    locale,
    limit,
    "Récupéré dans la base de connaissances locale. Aucune recherche sur le web n’a été faite, et ce n’est pas un modèle de langue.",
    "مُسترجَع من قاعدة المعرفة المحلية. لم يُجرَ بحث على الويب، وهذا ليس نموذجًا لغويًا.",
    "جابيناه من المعرفة اللي في الجهاز. ما دارنا حتى بحث في الويب، وما هوش نموذج لغوي.",
  );
}

function sections(locale: Locale, intent: string, entry: KnowledgeEntry, body: string): EngineSection[] {
  const title = shownTitle(entry, locale);
  return [
    {
      heading: line(locale, "Retrieved entry", "Fiche retrouvée", "المدخل المسترجع", "البطاقة اللي جبناها"),
      body: `${title} (${entry.yearLabel})`,
      kind: "fact",
    },
    { heading: line(locale, "Intent", "Intention", "القصد", "اشنو تبي"), body: intent, kind: "fact" },
    {
      heading: line(locale, "From the entry", "Dans la fiche", "من المدخل", "من البطاقة"),
      body,
      kind: "fact",
    },
    { heading: line(locale, "Sources", "Sources", "المصادر", "المصادر"), body: citation(entry, locale), kind: "fact" },
    { heading: line(locale, "Limit", "Limite", "الحد", "وين نوقفو"), body: limitBody(locale), kind: "fact" },
  ];
}

function grounded(
  entry: KnowledgeEntry,
  intent: Intent,
  intentName: string,
  locale: Locale,
): EngineResponse {
  const body = fieldText(entry, intent, locale);
  const relatedEntry = entry.relatedEntryIds
    .map((id) => getKnowledgeEntry(id))
    .find((item) => item !== undefined);
  const relatedSentence = relationSentence(entry, relatedEntry, locale);
  const named = people(entry);
  const peopleSentence = named
    ? line(
        locale,
        ` People and organizations named in the entry: ${named}.`,
        ` Personnes et organisations nommées dans la fiche : ${named}.`,
        ` الأشخاص والمؤسسات المذكورة في المدخل: ${named}.`,
        ` الناس والمؤسسات المذكورين في البطاقة: ${named}.`,
      )
    : "";
  const title = shownTitle(entry, locale);
  const source = citation(entry, locale);
  const notice = isFictional(entry) ? `${fictionLabel(locale)} ` : "";
  const english = `${notice}${body}${peopleSentence}${relatedSentence} Local knowledge entry “${entry.title}” (${entry.yearLabel}). Source: ${source}`;
  const text =
    locale === "en"
      ? english
      : line(
          locale,
          english,
          `${notice}${body}${peopleSentence}${relatedSentence} Fiche locale « ${title} » (${entry.yearLabel}). Source : ${source}`,
          `${notice}${body}${peopleSentence}${relatedSentence} مدخل المعرفة المحلي «${title}» (${entry.yearLabel}). المصدر: ${source}`,
          `${notice}${body}${peopleSentence}${relatedSentence} بطاقة محلية «${title}» (${entry.yearLabel}). المصدر: ${source}`,
        );
  return {
    text,
    generation: 3,
    knowledgeEntryIds: [entry.id],
    followUps: followUps(entry, locale),
    sections: sections(locale, intentName, entry, `${notice}${body}`),
    coverage: isFictional(entry) || (relatedEntry !== undefined && isFictional(relatedEntry)) ? "partial" : "grounded",
  };
}

function relationSentence(entry: KnowledgeEntry, related: KnowledgeEntry | undefined, locale: Locale): string {
  if (!related) return "";
  const link = entry.links?.find((item) => item.id === related.id);
  const title = locale === "en" ? related.title : shownTitle(related, locale);
  if (link?.relation === "contribution_documentee") {
    return line(
      locale,
      ` The museum database records a documented contribution to ${related.title}.`,
      ` La base du musée enregistre une contribution documentée vers ${title}.`,
      ` تسجل قاعدة المتحف مساهمة موثقة نحو ${title}.`,
      ` قاعدة المتحف تسجل مساهمة متثبتة مع ${title}.`,
    );
  }
  if (link && isFictional(related)) {
    return line(
      locale,
      ` ${fictionLabel(locale, title)} The museum database records a narrative link to ${related.title}. That link is not evidence that the scenario happened.`,
      ` ${fictionLabel(locale, title)} La base du musée enregistre un lien narratif vers ${title}. Ce lien n’est pas une preuve que le scénario a eu lieu.`,
      ` ${fictionLabel(locale, title)} تسجل قاعدة المتحف صلة سردية إلى ${title}. هذه الصلة ليست دليلًا على أن السيناريو وقع.`,
      ` ${fictionLabel(locale, title)} قاعدة المتحف تسجل ربط حكاية مع ${title}. هاذ الربط ما هوش دليل إن السيناريو صار.`,
    );
  }
  if (link) {
    return line(
      locale,
      ` The museum database records a narrative link to ${related.title}, not a demonstrated cause.`,
      ` La base du musée enregistre un lien narratif vers ${title}, pas une cause démontrée.`,
      ` تسجل قاعدة المتحف صلة سردية إلى ${title}، وليست سببًا مثبتًا.`,
      ` قاعدة المتحف تسجل ربط حكاية مع ${title}، ما هيش سبب متبت.`,
    );
  }
  return line(
    locale,
    ` A related entry in this base is ${related.title}.`,
    ` Une fiche liée dans cette base est ${title}.`,
    ` مدخل مرتبط في هذه القاعدة هو ${title}.`,
    ` بطاقة مربوطة في هاذ القاعدة هي ${title}.`,
  );
}

function notFound(locale: Locale): EngineResponse {
  const titles = suggestEntryTitles();
  const list = titles.join(", ");
  return {
    text: line(
      locale,
      `I don't have enough verified information about that in my offline knowledge base. I can retrieve reviewed entries such as ${list}.`,
      `Je n’ai pas assez d’information vérifiée là-dessus dans ma base hors ligne. Je peux retrouver des fiches relues comme ${list}.`,
      `ليس لدي معلومات موثقة كافية عن ذلك في قاعدة المعرفة غير المتصلة. أستطيع استرجاع مدخلات مراجعة مثل ${list}.`,
      `ما عنديش معلومات متثبتة كافي على هاذ الشي في القاعدة اللي في الجهاز. نقدر نجيب بطاقات متراجعة كيما ${list}.`,
    ),
    generation: 3,
    knowledgeEntryIds: [],
    followUps: titles.slice(0, 3).map((title) =>
      locale === "en"
        ? `What is ${title}?`
        : line(locale, "", `Qu’est-ce que ${title} ?`, `ما هو ${title}؟`, `شن هو ${title}؟`),
    ),
    sections: [
      {
        heading: line(locale, "Intent", "Intention", "القصد", "اشنو تبي"),
        body: line(locale, "Not found", "Introuvable", "غير موجود", "ما لقيناهش"),
        kind: "fact",
      },
      { heading: line(locale, "Limit", "Limite", "الحد", "وين نوقفو"), body: limitBody(locale), kind: "fact" },
    ],
    coverage: "not_found",
  };
}

function respondTo(request: EngineRequest): EngineResponse {
  const locale = request.locale;
  const normalized = normalizeMessage(request.message);
  if (!normalized) {
    return {
      text: line(
        locale,
        "The message was empty, so I did not search the offline knowledge base.",
        "Le message était vide, donc je n’ai pas cherché dans la base hors ligne.",
        "كانت الرسالة فارغة، لذلك لم أبحث في قاعدة المعرفة غير المتصلة.",
        "الكلام كان خاوي، لهاذا ما فتشتش في القاعدة اللي في الجهاز.",
      ),
      generation: 3,
      knowledgeEntryIds: [],
      coverage: "not_found",
    };
  }

  if (
    hasPhrase(normalized, "who are you") ||
    hasPhrase(normalized, "what are you") ||
    hasPhrase(normalized, "language model") ||
    hasPhrase(normalized, "llm") ||
    hasPhrase(normalized, "qui es tu") ||
    hasPhrase(normalized, "من أنت") ||
    hasPhrase(normalized, "شكون نت") ||
    hasPhrase(normalized, "شكون انت")
  ) {
    return {
      text: line(
        locale,
        "I retrieve curated entries from a local knowledge base and cite them. If the offline AI pack is installed, a small local neural model (multilingual-e5-small) can help me find an entry by meaning, but it does not write my replies. I am not a language model that generates text, and I do not search the web.",
        "Je retrouve des fiches choisies dans une base locale et je les cite. Si le pack IA hors ligne est installé, un petit modèle neuronal local (multilingual-e5-small) peut m’aider à trouver une fiche par le sens, mais il n’écrit pas mes réponses. Je ne suis pas un modèle de langue qui génère du texte, et je ne cherche pas sur le web.",
        "أسترجع مدخلات منتقاة من قاعدة محلية وأذكرها. إذا كانت حزمة الذكاء الاصطناعي دون اتصال مثبتة، يمكن لنموذج عصبي محلي صغير (multilingual-e5-small) أن يساعدني في إيجاد مدخل حسب المعنى، لكنه لا يكتب ردودي. لست نموذجًا لغويًا يولّد النص، ولا أبحث في الويب.",
        "نجيب بطاقات مختارة من قاعدة في الجهاز ونذكرهم. إلا كانت الباكة منزلة، موديل عصبي صغير في الجهاز (multilingual-e5-small) يقدر يعاوني نلقى البطاقة بالمعنى، ولكن ما يكتبش ردودي. ما نيش نموذج لغوي يولّد الكلام، وما نفتشش في الويب.",
      ),
      generation: 3,
      knowledgeEntryIds: [],
      followUps: [line(locale, "What is ELIZA?", "Qu’est-ce que ELIZA ?", "ما هو ELIZA؟", "شن هو ELIZA؟")],
      sections: [
        {
          heading: line(locale, "Intent", "Intention", "القصد", "اشنو تبي"),
          body: line(locale, "Identity", "Identité", "الهوية", "شكون"),
          kind: "fact",
        },
        { heading: line(locale, "Limit", "Limite", "الحد", "وين نوقفو"), body: limitBody(locale), kind: "fact" },
      ],
      coverage: "partial",
    };
  }

  const lexical = searchKnowledge(request.message);
  const intent = intentOf(normalized);

  if (
    (hasPhrase(normalized, "help") ||
      hasPhrase(normalized, "what can you do") ||
      hasPhrase(normalized, "aide") ||
      hasPhrase(normalized, "مساعدة") ||
      hasPhrase(normalized, "عاوني") ||
      hasPhrase(normalized, "عاونّي")) &&
    lexical.length === 0
  ) {
    const list = suggestEntryTitles(12).join(", ");
    return {
      text: line(
        locale,
        `I search a local set of reviewed entries and cite the source stored with each one. Ask about ${list}.`,
        `Je cherche dans un ensemble local de fiches relues et je cite la source enregistrée avec chacune. Demandez ${list}.`,
        `أبحث في مجموعة محلية من المدخلات المراجعة وأذكر المصدر المخزن مع كل واحد. اسأل عن ${list}.`,
        `نفتش في مجموعة محلية من البطاقات المتراجعة ونذكر المصدر المخزن مع كل واحدة. اسأل على ${list}.`,
      ),
      generation: 3,
      knowledgeEntryIds: [],
      followUps: [line(locale, "What is ELIZA?", "Qu’est-ce que ELIZA ?", "ما هو ELIZA؟", "شن هو ELIZA؟"), line(locale, "compare ELIZA and the Transformer", "comparer ELIZA et le Transformer", "قارن ELIZA و Transformer", "قارن ELIZA و Transformer")],
      sections: [
        {
          heading: line(locale, "Intent", "Intention", "القصد", "اشنو تبي"),
          body: line(locale, "Help", "Aide", "مساعدة", "عون"),
          kind: "fact",
        },
        { heading: line(locale, "Limit", "Limite", "الحد", "وين نوقفو"), body: limitBody(locale), kind: "fact" },
      ],
      coverage: "partial",
    };
  }

  const remembered = previousEntry(request.recentMessages);
  const continuing = Boolean(
    remembered && isCarryForward(request.message) && !namesDistinctEntry(request.message, remembered),
  );
  const hits = lexical.length > 0 || continuing ? lexical : [...(request.semanticHits ?? [])];

  if (intent === "comparison") {
    const [first, second] = hits;
    if (first && second) {
      const pieces = hits.map((hit) => {
        const notice = isFictional(hit.entry) ? `${fictionLabel(locale)} ` : "";
        const title = locale === "en" ? hit.entry.title : shownTitle(hit.entry, locale);
        const summary = locale === "en" ? hit.entry.summary : entryField(hit.entry, locale, "summary");
        return `${notice}${title} (${hit.entry.yearLabel}): ${summary}`;
      });
      const firstTitle = shownTitle(first.entry, locale);
      const secondTitle = shownTitle(second.entry, locale);
      const sources = hits.map((hit) => citation(hit.entry, locale)).join(" ");
      const closing = line(
        locale,
        "These are separate entries. This comparison does not rank them.",
        "Ce sont des fiches séparées. Cette comparaison ne les classe pas.",
        "هذه مدخلات منفصلة. هذه المقارنة لا ترتبها.",
        "هاذو بطاقات مفصولين. هاذ المقارنة ما ترتبهمش.",
      );
      const sourceLabel = line(locale, "Sources:", "Sources :", "المصادر:", "المصادر:");
      const text = `${pieces.join(" ")} ${closing} ${sourceLabel} ${sources}`;
      return {
        text,
        generation: 3,
        knowledgeEntryIds: hits.map((hit) => hit.entry.id),
        followUps: [
          locale === "en" ? `Why does ${first.entry.title} matter?` : line(locale, "", `Pourquoi ${firstTitle} compte`, `لماذا يهم ${firstTitle}`, `علاش ${firstTitle} يهم`),
          locale === "en" ? `Why does ${second.entry.title} matter?` : line(locale, "", `Pourquoi ${secondTitle} compte`, `لماذا يهم ${secondTitle}`, `علاش ${secondTitle} يهم`),
        ],
        sections: [
          {
            heading: line(locale, "Retrieved entries", "Fiches retrouvées", "المدخلات المسترجعة", "البطاقات اللي جبناهم"),
            body:
              locale === "en"
                ? `${first.entry.title} (${first.entry.yearLabel}); ${second.entry.title} (${second.entry.yearLabel})`
                : `${firstTitle} (${first.entry.yearLabel}); ${secondTitle} (${second.entry.yearLabel})`,
            kind: "fact",
          },
          {
            heading: line(locale, "Intent", "Intention", "القصد", "اشنو تبي"),
            body: line(locale, "Comparison", "Comparaison", "مقارنة", "مقارنة"),
            kind: "fact",
          },
          { heading: line(locale, "Sources", "Sources", "المصادر", "المصادر"), body: sources, kind: "fact" },
          { heading: line(locale, "Limit", "Limite", "الحد", "وين نوقفو"), body: limitBody(locale), kind: "fact" },
        ],
        coverage: hits.some((hit) => isFictional(hit.entry)) ? "partial" : "grounded",
      };
    }
    if (first) {
      const summary = entryField(first.entry, locale, "summary");
      const title = shownTitle(first.entry, locale);
      const english = `I can cite ${first.entry.title}, but I do not have a second verified entry for that comparison. ${first.entry.summary} Source: ${citation(first.entry, locale)}`;
      return {
        text:
          locale === "en"
            ? english
            : line(
                locale,
                english,
                `Je peux citer ${title}, mais je n’ai pas de seconde fiche vérifiée pour cette comparaison. ${summary} Source : ${citation(first.entry, locale)}`,
                `أستطيع ذكر ${title}، لكن ليس لدي مدخل موثق ثانٍ لهذه المقارنة. ${summary} المصدر: ${citation(first.entry, locale)}`,
                `نقدر نذكر ${title}، لكن ما عنديش بطاقة متثبتة ثانية لهاذ المقارنة. ${summary} المصدر: ${citation(first.entry, locale)}`,
              ),
        generation: 3,
        knowledgeEntryIds: [first.entry.id],
        followUps: [
          locale === "en"
            ? `What is ${first.entry.title}?`
            : line(locale, "", `Qu’est-ce que ${title} ?`, `ما هو ${title}؟`, `شن هو ${title}؟`),
        ],
        sections: sections(locale, line(locale, "Comparison", "Comparaison", "مقارنة", "مقارنة"), first.entry, locale === "en" ? first.entry.summary : summary),
        coverage: "partial",
      };
    }
  }

  if (
    hits.length === 0 &&
    remembered &&
    isCarryForward(request.message) &&
    !namesDistinctEntry(request.message, remembered)
  ) {
    const heading = line(locale, "Follow-up", "Suite", "متابعة", "تكملة");
    if (asksForExample(request.message)) {
      const base = grounded(remembered, "followUp", heading, locale);
      const note = storedExample(remembered, locale);
      return {
        ...base,
        text: `${note} ${citeSources(remembered, locale)}`,
        sections: base.sections?.map((section, index) => (index === 0 ? { ...section, body: note } : section)),
      };
    }
    return grounded(remembered, intent === "importance" ? "importance" : intent === "history" ? "history" : "followUp", heading, locale);
  }

  if (hits.length === 0 && intent === "followUp") {
    const previousId = lastCitedId(request.recentMessages);
    const previous = previousId ? getKnowledgeEntry(previousId) : undefined;
    if (previous) return grounded(previous, "followUp", line(locale, "Follow-up", "Suite", "متابعة", "تكملة"), locale);
    return {
      text: line(
        locale,
        "I need an earlier retrieved entry before I can continue. Name a topic that is in the offline knowledge base.",
        "J’ai besoin d’une fiche déjà retrouvée avant de continuer. Nommez un sujet qui est dans la base hors ligne.",
        "أحتاج مدخلًا استُرجع من قبل قبل أن أتابع. سمِّ موضوعًا موجودًا في قاعدة المعرفة غير المتصلة.",
        "نحتاج بطاقة جبناها من قبل قبل ما نكملو. سمي موضوع كاين في القاعدة اللي في الجهاز.",
      ),
      generation: 3,
      knowledgeEntryIds: [],
      followUps: [line(locale, "What is ELIZA?", "Qu’est-ce que ELIZA ?", "ما هو ELIZA؟", "شن هو ELIZA؟")],
      sections: [
        {
          heading: line(locale, "Intent", "Intention", "القصد", "اشنو تبي"),
          body: line(locale, "Follow-up", "Suite", "متابعة", "تكملة"),
          kind: "fact",
        },
        { heading: line(locale, "Limit", "Limite", "الحد", "وين نوقفو"), body: limitBody(locale), kind: "fact" },
      ],
      coverage: "not_found",
    };
  }

  const selected = hits[0];
  if (!selected) return notFound(locale);
  return grounded(selected.entry, intent, intentLabel(intent, locale), locale);
}

function intentLabel(intent: Intent, locale: Locale): string {
  if (intent === "history") return line(locale, "History", "Histoire", "تاريخ", "تاريخ");
  if (intent === "importance") return line(locale, "Importance", "Importance", "أهمية", "أهمية");
  if (intent === "explanation") return line(locale, "Explanation", "Explication", "شرح", "تفسير");
  if (intent === "comparison") return line(locale, "Comparison", "Comparaison", "مقارنة", "مقارنة");
  if (intent === "followUp") return line(locale, "Follow-up", "Suite", "متابعة", "تكملة");
  return line(locale, "Definition", "Définition", "تعريف", "تعريف");
}

export const generation3: ResponseEngine = {
  generation: 3,
  respond(request) {
    return applyLocale(respondTo(request), request.locale);
  },
};
