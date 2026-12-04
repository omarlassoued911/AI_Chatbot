import { line } from "../i18n/line.ts";
import { citeSources, fictionLabel, isFictional } from "../knowledge/epistemic.ts";
import { getKnowledgeEntry, searchKnowledge, suggestEntryTitles } from "../knowledge/search.ts";
import type { KnowledgeEntry } from "../knowledge/schema.ts";
import { entryDisplayTitle, entryField, nativeSuggestionTitle } from "../knowledge/view.ts";
import { isCarryForward, namesDistinctEntry, previousEntry } from "./context.ts";
import { applyLocale, hasPhrase, normalizeMessage } from "./text.ts";
import type { EngineRequest, EngineResponse, EngineSection, Locale, ResponseEngine } from "./types.ts";

const limit =
  "The facts come from the offline knowledge base. The scenario is speculative, uses no new numbers, and is not a prediction.";

export const generation5: ResponseEngine = {
  generation: 5,
  respond(request) {
    return applyLocale(respondTo(request), request.locale);
  },
};

function respondTo(request: EngineRequest): EngineResponse {
  const locale = request.locale;
  const normalized = normalizeMessage(request.message);
  if (
    hasPhrase(normalized, "who are you") ||
    hasPhrase(normalized, "what are you") ||
    hasPhrase(normalized, "language model") ||
    hasPhrase(normalized, "llm") ||
    hasPhrase(normalized, "qui es tu") ||
    hasPhrase(normalized, "من أنت") ||
    hasPhrase(normalized, "شكون نت")
  ) {
    return {
      text: line(
        locale,
        "I separate reviewed local facts from one speculative scenario. I am not a language model, and I do not know the future.",
        "Je sépare des faits locaux relus d’un scénario spéculatif. Je ne suis pas un modèle de langue, et je ne connais pas l’avenir.",
        "أفصل الوقائع المحلية المراجعة عن سيناريو افتراضي واحد. لست نموذجًا لغويًا، ولا أعرف المستقبل.",
        "نفرق بين الواقع المحلي المتراجع وسيناريو واحد متخيل. ما نيش نموذج لغوي، وما نعرفش اللي جاي.",
      ),
      generation: 5,
      knowledgeEntryIds: [],
      coverage: "partial",
      followUps: [mightFollow(locale, "ELIZA")],
      sections: [
        {
          heading: factHeading(locale),
          body: line(
            locale,
            "This reply is a description of the local composer, not a historical entry.",
            "Cette réponse décrit le compositeur local, ce n’est pas une fiche historique.",
            "هذا الرد وصف للمنشئ المحلي، وليس مدخلًا تاريخيًا.",
            "هاذ الرد وصف للمحرك اللي في الجهاز، ما هيش بطاقة تاريخ.",
          ),
          kind: "fact",
        },
        {
          heading: uncertainHeading(locale),
          body: line(
            locale,
            "No future scenario is offered for an identity question.",
            "Aucun scénario futur n’est proposé pour une question d’identité.",
            "لا يُعرض سيناريو مستقبلي لسؤال عن الهوية.",
            "ما كاين حتى سيناريو قدام لسؤال على شكون.",
          ),
          kind: "uncertainty",
        },
      ],
    };
  }

  if (
    (hasPhrase(normalized, "help") ||
      hasPhrase(normalized, "what can you do") ||
      hasPhrase(normalized, "aide") ||
      hasPhrase(normalized, "مساعدة") ||
      hasPhrase(normalized, "عاوني")) &&
    searchKnowledge(request.message).length === 0
  ) {
    return {
      text: line(
        locale,
        "I can start from a reviewed discovery, label what the entry establishes, and then offer one speculative scenario. I do not know the future. Try ELIZA, Shakey, or the transistor.",
        "Je peux partir d’une découverte relue, dire ce que la fiche établit, puis proposer un scénario spéculatif. Je ne connais pas l’avenir. Essayez ELIZA, Shakey ou le transistor.",
        "أستطيع أن أبدأ من اكتشاف مراجع، وأبيّن ما يثبته المدخل، ثم أعرض سيناريو افتراضيًا واحدًا. لا أعرف المستقبل. جرب ELIZA أو Shakey أو الترانزستور.",
        "نقدر نبداو من اكتشاف متراجع، ونقولو اشنو تثبت البطاقة، ومن بعد نعرضو سيناريو واحد متخيل. ما نعرفوش اللي جاي. جرب ELIZA ولا Shakey ولا الترانزستور.",
      ),
      generation: 5,
      knowledgeEntryIds: [],
      coverage: "partial",
      followUps: [mightFollow(locale, "ELIZA"), mightFollow(locale, "Shakey")],
      sections: [
        {
          heading: factHeading(locale),
          body: line(
            locale,
            "This is a description of the local composer, not a historical entry.",
            "Ceci décrit le compositeur local, ce n’est pas une fiche historique.",
            "هذا وصف للمنشئ المحلي، وليس مدخلًا تاريخيًا.",
            "هذا وصف للمحرك اللي في الجهاز، ما هيش بطاقة تاريخ.",
          ),
          kind: "fact",
        },
        {
          heading: uncertainHeading(locale),
          body: line(
            locale,
            "No scenario is offered until a reviewed entry is named.",
            "Aucun scénario n’est proposé tant qu’une fiche relue n’est pas nommée.",
            "لا يُعرض سيناريو قبل تسمية مدخل مراجع.",
            "ما كاين سيناريو حتى تتسمى بطاقة متراجعة.",
          ),
          kind: "uncertainty",
        },
      ],
    };
  }

  const remembered = previousEntry(request.recentMessages);
  const carried = Boolean(remembered && isCarryForward(request.message) && !namesDistinctEntry(request.message, remembered));
  const lexical = searchKnowledge(request.message);
  const hits =
    carried && remembered
      ? [{ entry: remembered, score: 0, matchedField: "follow-up" }]
      : lexical.length > 0
        ? lexical
        : [...(request.semanticHits ?? [])];
  const entries = hits.map((hit) => hit.entry);
  if (entries.length === 0) {
    const titles = suggestEntryTitles(4);
    return {
      text: line(
        locale,
        `I don't have enough verified information about that in the offline knowledge base, so I will not invent a future for it. Reviewed starting points include ${titles.join(", ")}.`,
        `Je n’ai pas assez d’information vérifiée là-dessus dans la base hors ligne, donc je n’inventerai pas d’avenir pour cela. Des points de départ relus : ${titles.join(", ")}.`,
        `ليس لدي معلومات موثقة كافية عن ذلك في قاعدة المعرفة غير المتصلة، لذلك لن أخترع مستقبلًا له. نقاط البداية المراجعة تشمل ${titles.join(", ")}.`,
        `ما عنديش معلومات متثبتة كافي على هاذ الشي في القاعدة اللي في الجهاز، لهاذا ما نخترعش ليه مستقبل. نقاط البداية المتراجعة فيها ${titles.join(", ")}.`,
      ),
      generation: 5,
      knowledgeEntryIds: [],
      coverage: "not_found",
      followUps: titles.slice(0, 2).map((title) => mightFollow(locale, title)),
      sections: [
        {
          heading: factHeading(locale),
          body: line(
            locale,
            "No reviewed entry matches this question.",
            "Aucune fiche relue ne correspond à cette question.",
            "لا يطابق هذه السؤال أي مدخل مراجع.",
            "حتى بطاقة متراجعة ما تطابقش هاذ السؤال.",
          ),
          kind: "fact",
        },
        {
          heading: uncertainHeading(locale),
          body: line(
            locale,
            "Without a reviewed entry, a scenario would be an invention. None is offered.",
            "Sans fiche relue, un scénario serait une invention. Aucun n’est proposé.",
            "من غير مدخل مراجع، يكون السيناريو اختراعًا. لا يُعرض شيء.",
            "بلا بطاقة متراجعة، السيناريو يكون اختراع. ما نعرضو حتى شيء.",
          ),
          kind: "uncertainty",
        },
      ],
    };
  }

  const documented = entries.filter((entry) => !isFictional(entry));
  const fictional = entries.filter((entry) => isFictional(entry));
  const known = (documented.length > 0 ? documented : fictional)
    .map((entry) => {
      const sentence = knownSentence(entry, locale);
      return isFictional(entry) ? `${fictionLabel(locale)} ${sentence}` : sentence;
    })
    .join(" ");
  const links = recordedLinks(entries, locale);
  const scenario =
    fictional.length > 0 ? fictionScene(fictional, locale, documented.length > 0) : scenarioFor(documented, locale);
  const sections: EngineSection[] = [
    { heading: factHeading(locale), body: `${known} ${links}`.trim(), kind: "fact" },
    { heading: scenarioHeading(locale), body: scenario.scene, kind: "scenario" },
    { heading: uncertainHeading(locale), body: scenario.uncertain, kind: "uncertainty" },
  ];
  const limitText = line(
    locale,
    limit,
    "Les faits viennent de la base hors ligne. Le scénario est spéculatif, n’ajoute aucun chiffre, et n’est pas une prédiction.",
    "الوقائع من قاعدة المعرفة غير المتصلة. السيناريو افتراضي، ولا يضيف أرقامًا جديدة، وليس تنبؤًا.",
    "الواقع من القاعدة اللي في الجهاز. السيناريو متخيل، ما يزيد حتى رقم جديد، وما هوش تنبؤ.",
  );
  return {
    text: line(
      locale,
      `What we know: ${known} ${links} One possible future scenario: ${scenario.scene} What remains uncertain: ${scenario.uncertain} ${limit}`,
      `Ce que nous savons : ${known} ${links} Un scénario futur possible : ${scenario.scene} Ce qui reste incertain : ${scenario.uncertain} ${limitText}`,
      `ما نعرفه: ${known} ${links} سيناريو مستقبلي ممكن: ${scenario.scene} ما يبقى غير مؤكد: ${scenario.uncertain} ${limitText}`,
      `اللي نعرفوه: ${known} ${links} سيناريو واحد ممكن قدام: ${scenario.scene} اللي باقي ما نعرفوهش: ${scenario.uncertain} ${limitText}`,
    ),
    generation: 5,
    knowledgeEntryIds: entries.map((entry) => entry.id),
    coverage:
      fictional.length > 0 ||
      entries.some((entry) =>
        entry.relatedEntryIds.some((id) => {
          const related = getKnowledgeEntry(id);
          return related !== undefined && isFictional(related);
        }),
      )
        ? "partial"
        : "grounded",
    followUps: futureFollowUps(entries, locale),
    sections,
  };
}

function factHeading(locale: Locale): string {
  return line(locale, "What we know", "Ce que nous savons", "ما نعرفه", "اللي نعرفوه");
}

function scenarioHeading(locale: Locale): string {
  return line(
    locale,
    "One possible future scenario",
    "Un scénario futur possible",
    "سيناريو مستقبلي ممكن",
    "سيناريو واحد ممكن قدام",
  );
}

function uncertainHeading(locale: Locale): string {
  return line(locale, "What remains uncertain", "Ce qui reste incertain", "ما يبقى غير مؤكد", "اللي باقي ما نعرفوهش");
}

function knownSentence(entry: KnowledgeEntry, locale: Locale): string {
  const source = citeSources(entry, locale);
  if (locale === "en") {
    return `${entry.title} (${entry.yearLabel}, ${entry.category}): ${entry.summary} ${source}`;
  }
  return `${entryDisplayTitle(entry, locale)} (${entry.yearLabel}, ${entry.category}): ${entryField(entry, locale, "summary")} ${source}`;
}

function fictionScene(
  entries: readonly KnowledgeEntry[],
  locale: Locale,
  mixed: boolean,
): { scene: string; uncertain: string } {
  const quotes = entries
    .map((entry) => {
      const title = locale === "en" ? entry.title : entryDisplayTitle(entry, locale);
      return `${title} (${entry.yearLabel}): ${entryField(entry, locale, "summary")}`;
    })
    .join(" ");
  const scene = line(
    locale,
    `${mixed ? "The documented entries above stay separate from this museum fiction. " : ""}The museum timeline states this as fiction, not as an outcome that followed from a documented record. ${quotes}`,
    `${mixed ? "Les fiches documentées ci-dessus restent séparées de cette fiction du musée. " : ""}La chronologie du musée présente ceci comme une fiction, pas comme un résultat issu d’une fiche documentée. ${quotes}`,
    `${mixed ? "المدخلات الموثقة أعلاه تبقى منفصلة عن خيال المتحف هذا. " : ""}الخط الزمني للمتحف يعرض هذا كخيال، لا كنتيجة تلت سجلًا موثقًا. ${quotes}`,
    `${mixed ? "البطاقات المتثبتة فوق تبقى مفصولة على هاذ الخيال تاع المتحف. " : ""}الخط الزمني تاع المتحف يعرض هذا كخيال، ما هوش نتيجة جات من بطاقة متثبتة. ${quotes}`,
  );
  const uncertain = line(
    locale,
    "The local database does not record this scenario as an event that happened. A stored reference, when the record has one, is not evidence that the scenario occurred.",
    "La base locale n’enregistre pas ce scénario comme un événement qui a eu lieu. Une référence stockée, quand la fiche en a une, n’est pas une preuve que le scénario s’est produit.",
    "لا تسجل القاعدة المحلية هذا السيناريو كحدث وقع. المرجع المخزن، إن وُجد في البطاقة، ليس دليلًا على أن السيناريو حدث.",
    "القاعدة المحلية ما تسجلش هاذ السيناريو كحاجة صارت. المرجع المخزن، إلا كانت البطاقة فيها واحد، ما هوش دليل إن السيناريو صار.",
  );
  return { scene, uncertain };
}

function mightFollow(locale: Locale, title: string): string {
  return line(
    locale,
    `What might follow from ${title}?`,
    `Que pourrait suivre ${title} ?`,
    `ماذا قد يلي ${title}؟`,
    `اشنو يقدر يجي من بعد ${title}؟`,
  );
}

function futureFollowUps(entries: readonly KnowledgeEntry[], locale: Locale): string[] {
  const first = entries[0];
  if (!first) return [mightFollow(locale, "ELIZA")];
  const related = getKnowledgeEntry(first.relatedEntryIds[0] ?? "");
  const firstTitle = locale === "en" ? first.title : nativeSuggestionTitle(first, locale);
  const secondTitle =
    related && related.id !== first.id
      ? locale === "en"
        ? related.title
        : nativeSuggestionTitle(related, locale)
      : locale === "en"
        ? "ENIAC"
        : undefined;
  const questions = [
    firstTitle ? mightFollow(locale, firstTitle) : undefined,
    secondTitle ? mightFollow(locale, secondTitle) : undefined,
  ].filter((question): question is string => Boolean(question));
  if (questions.length > 0) return questions;
  return [
    line(
      locale,
      "Continue from the local records.",
      "Continue à partir des fiches locales.",
      "تابع من السجلات المحلية.",
      "زيد",
    ),
  ];
}

function recordedLinks(entries: readonly KnowledgeEntry[], locale: Locale): string {
  const sentences: string[] = [];
  for (const entry of entries) {
    for (const relatedId of entry.relatedEntryIds) {
      const related = getKnowledgeEntry(relatedId);
      if (!related) continue;
      const sameField = related.category === entry.category;
      const link = entry.links?.find((item) => item.id === related.id);
      const english = link
        ? link.relation === "contribution_documentee"
          ? `${entry.title} records a documented contribution to ${related.title}.`
          : isFictional(related)
            ? `${fictionLabel(locale, related.title)} ${entry.title} has a narrative link to ${related.title}. That link is not evidence that the scenario happened.`
            : `${entry.title} records a narrative link to ${related.title}. That link is not a demonstrated cause.`
        : sameField
          ? `${entry.title} lists ${related.title}; both are filed under ${entry.category}.`
          : `${entry.title} (${entry.category}) lists ${related.title} (${related.category}). That is a recorded link between two fields.`;
      const left = entryDisplayTitle(entry, locale);
      const right = entryDisplayTitle(related, locale);
      const fr = link
        ? link.relation === "contribution_documentee"
          ? `${left} enregistre une contribution documentée vers ${right}.`
          : isFictional(related)
            ? `${fictionLabel(locale, right)} ${left} a un lien narratif vers ${right}. Ce lien n’est pas une preuve que le scénario a eu lieu.`
            : `${left} enregistre un lien narratif vers ${right}. Ce lien n’est pas une cause démontrée.`
        : sameField
          ? `${left} liste ${right} ; les deux sont classés sous ${entry.category}.`
          : `${left} (${entry.category}) liste ${right} (${related.category}). C’est un lien enregistré entre deux domaines.`;
      const ar = link
        ? link.relation === "contribution_documentee"
          ? `${left} يسجل مساهمة موثقة نحو ${right}.`
          : isFictional(related)
            ? `${fictionLabel(locale, right)} لدى ${left} صلة سردية إلى ${right}. هذه الصلة ليست دليلًا على أن السيناريو وقع.`
            : `${left} يسجل صلة سردية إلى ${right}. هذه الصلة ليست سببًا مثبتًا.`
        : sameField
          ? `${left} يسرد ${right}؛ وكلاهما مصنف تحت ${entry.category}.`
          : `${left} (${entry.category}) يسرد ${right} (${related.category}). هذه صلة مسجلة بين مجالين.`;
      const mey = link
        ? link.relation === "contribution_documentee"
          ? `${left} يسجل مساهمة متثبتة مع ${right}.`
          : isFictional(related)
            ? `${fictionLabel(locale, right)} ${left} عندو ربط حكاية مع ${right}. هاذ الربط ما هوش دليل إن السيناريو صار.`
            : `${left} يسجل ربط حكاية مع ${right}. هاذ الربط ما هوش سبب متبت.`
        : sameField
          ? `${left} يذكر ${right}؛ والاثنين مصنفين تحت ${entry.category}.`
          : `${left} (${entry.category}) يذكر ${right} (${related.category}). هذا ربط متسجل بين مجالين.`;
      sentences.push(locale === "en" ? english : line(locale, english, fr, ar, mey));
    }
  }
  if (entries.length < 2) return sentences.join(" ");
  const [first, second] = entries;
  if (!first || !second) return sentences.join(" ");
  const linked = first.relatedEntryIds.includes(second.id) || second.relatedEntryIds.includes(first.id);
  if (!linked) {
    const english = `${first.title} and ${second.title} were both retrieved from the question. The dataset does not record a direct link between them.`;
    sentences.push(
      locale === "en"
        ? english
        : line(
            locale,
            english,
            `${entryDisplayTitle(first, locale)} et ${entryDisplayTitle(second, locale)} ont tous deux été retrouvés dans la question. Le jeu de données n’enregistre pas de lien direct entre eux.`,
            `استُرجع ${entryDisplayTitle(first, locale)} و${entryDisplayTitle(second, locale)} كلاهما من السؤال. مجموعة البيانات لا تسجل صلة مباشرة بينهما.`,
            `${entryDisplayTitle(first, locale)} و${entryDisplayTitle(second, locale)} الاثنين جبناهم من السؤال. البيانات ما فيهاش ربط مباشر بينهم.`,
          ),
    );
  }
  return sentences.join(" ");
}

function scenarioFor(entries: readonly KnowledgeEntry[], locale: Locale): { scene: string; uncertain: string } {
  const names =
    locale === "en"
      ? entries.map((entry) => entry.title).join(" and ")
      : entries.map((entry) => entryDisplayTitle(entry, locale)).join(locale === "fr" ? " et " : " و");
  const fields =
    locale === "en"
      ? [...new Set(entries.map((entry) => entry.category))].join(" and ")
      : [...new Set(entries.map((entry) => entry.category))].join(locale === "fr" ? " et " : " و");
  const scene = `This is speculative. Assumption: the roles already described for ${names} remain useful reference points, with no new date or quantity added. One possible consequence is that museums and classrooms keep using ${names} when they explain ${fields}, and visitors may treat a later technology as a continuation of those records. That continuation is a scenario, not an established outcome.`;
  const uncertain = `The local records do not say what people will choose, which institutions will be involved, or whether a later discovery will replace this story. Any effect on humanity beyond the cited history is uncertain. A useful check is to mark which sentence above is copied from a source and which sentence depends on the stated assumption.`;
  if (locale === "en") return { scene, uncertain };
  return {
    scene: line(
      locale,
      scene,
      `Ceci est spéculatif. Hypothèse : les rôles déjà décrits pour ${names} restent des repères utiles, sans date ni quantité nouvelle. Une conséquence possible est que les musées et les salles de classe continuent d’utiliser ${names} pour expliquer ${fields}, et que des visiteurs prennent une technique plus tardive pour une suite de ces fiches. Cette suite est un scénario, pas un résultat établi.`,
      `هذا افتراضي. الافتراض: الأدوار الموصوفة أصلًا لـ ${names} تبقى مراجع مفيدة، من غير تاريخ أو كمية جديدة. نتيجة ممكنة أن تستمر المتاحف والصفوف في استعمال ${names} حين تشرح ${fields}، وأن يرى الزوار تقنية لاحقة امتدادًا لتلك السجلات. ذلك الامتداد سيناريو، لا نتيجة ثابتة.`,
      `هذا متخيل. الافتراض: الأدوار اللي توصفات لـ ${names} تبقى مراجع تنفع، بلا عام جديد ولا كمية جديدة. نتيجة ممكنة إن المتاحف والصفوف يكملو يستعملو ${names} كي يفسرو ${fields}، والناس يحسبو تقنية من بعد تكملة لهاذ البطاقات. هاذ التكملة سيناريو، ما هيش نتيجة متثبتة.`,
    ),
    uncertain: line(
      locale,
      uncertain,
      `Les fiches locales ne disent pas ce que les gens choisiront, quelles institutions seront impliquées, ni si une découverte plus tardive remplacera cette histoire. Tout effet sur l’humanité au-delà de l’histoire citée est incertain. Une vérification utile est de marquer quelle phrase ci-dessus est copiée d’une source et laquelle dépend de l’hypothèse énoncée.`,
      `السجلات المحلية لا تقول ماذا سيختار الناس، ولا أي المؤسسات ستشارك، ولا إن كان اكتشاف لاحق سيبدل هذه القصة. أي أثر في البشرية خارج التاريخ المذكور غير مؤكد. فحص مفيد هو تمييز أي جملة أعلاه منسوخة من مصدر وأي جملة تعتمد على الافتراض المذكور.`,
      `البطاقات المحلية ما تقولش اشنو الناس يختارو، ولا اشنو المؤسسات تدخل، ولا واش اكتشاف من بعد يبدل هاذ الحكاية. أي أثر على الناس برا التاريخ المذكور ما نعرفوهش. فحص ينفع هو تميز اشنو جملة فوق منسوخة من مصدر واشنو جملة واقفة على الافتراض.`,
    ),
  };
}
