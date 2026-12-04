import { line } from "../i18n/line.ts";
import { getKnowledgeEntry, searchKnowledge, suggestEntryTitles } from "../knowledge/search.ts";
import type { KnowledgeEntry } from "../knowledge/schema.ts";
import { nativeSuggestionTitle } from "../knowledge/view.ts";
import { previousEntry } from "./context.ts";
import { applyLocale, hasPhrase, normalizeMessage } from "./text.ts";
import type { EngineRequest, EngineResponse, Locale, ResponseEngine } from "./types.ts";
import { runWorkflow } from "./workflow.ts";

function followUpsFor(locale: Locale, entries: readonly KnowledgeEntry[]): string[] {
  const title = entries
    .map((entry) => nativeSuggestionTitle(entry, locale))
    .find((item): item is string => Boolean(item));
  if (title) {
    return [
      line(
        locale,
        `Make a learning plan for ${title}`,
        `Faire un plan d’apprentissage pour ${title}`,
        `اكتب خطة تعلم لـ ${title}`,
        `اكتب خطة تعلم لـ ${title}`,
      ),
      line(locale, "Plan a museum tour", "Planifier une visite du musée", "خطط جولة في المتحف", "سوي جولة في المتحف"),
    ];
  }
  if (locale === "mey") {
    return [
      line(locale, "Plan a museum tour", "Planifier une visite du musée", "خطط جولة في المتحف", "سوي جولة في المتحف"),
    ];
  }
  return suggestEntryTitles(3).map((suggested) =>
    line(
      locale,
      `Plan a museum tour about ${suggested}`,
      `Planifier une visite du musée sur ${suggested}`,
      `خطط جولة في المتحف عن ${suggested}`,
      `سوي جولة في المتحف على ${suggested}`,
    ),
  );
}

function prepared(text: string, heading: string, locale: EngineRequest["locale"]): EngineResponse {
  return {
    text,
    generation: 4,
    knowledgeEntryIds: [],
    followUps: [
      line(locale, "Plan a museum tour", "Planifier une visite du musée", "خطط جولة في المتحف", "سوي جولة في المتحف"),
      line(
        locale,
        "Make a learning plan for ELIZA",
        "Faire un plan d’apprentissage pour ELIZA",
        "اكتب خطة تعلم لـ ELIZA",
        "اكتب خطة تعلم لـ ELIZA",
      ),
    ],
    sections: [
      { heading, body: text, kind: "plan" },
      {
        heading: line(locale, "Limit", "Limite", "الحد", "وين نوقفو"),
        body: line(
          locale,
          "This planner reads the local knowledge base. It does not browse the web or call an external tool.",
          "Ce planificateur lit la base de connaissances locale. Il ne parcourt pas le web et n’appelle pas d’outil externe.",
          "يقرأ هذا المخطط قاعدة المعرفة المحلية. لا يتصفح الويب ولا يستدعي أداة خارجية.",
          "هاذ المخطط يقرا المعرفة اللي في الجهاز. ما يفتحش الويب وما يعيطش لأداة برا.",
        ),
        kind: "plan",
      },
    ],
    coverage: "partial",
  };
}

export const generation4: ResponseEngine = {
  generation: 4,
  respond(request: EngineRequest): EngineResponse {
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
      return applyLocale(
        prepared(
          line(
            request.locale,
            "I run a local workflow: classify the request, retrieve reviewed entries, follow their stored related links, and compose a tour, a learning plan, or a connection list. I am not a language model.",
            "Je lance un parcours local : classer la demande, retrouver des fiches relues, suivre leurs liens enregistrés, et composer une visite, un plan d’apprentissage ou une liste de liaisons. Je ne suis pas un modèle de langue.",
            "أشغّل مسارًا محليًا: أصنف الطلب، وأسترجع المدخلات المراجعة، وأتبع روابطها المخزنة، وأصوغ جولة أو خطة تعلم أو قائمة صلات. لست نموذجًا لغويًا.",
            "نشغل خدمة محلية: نصنف الطلب، ونجيب البطاقات المتراجعة، ونتبع الربط المتخزن، ونركبو جولة ولا خطة تعلم ولا قائمة ربط. ما نيش نموذج لغوي.",
          ),
          line(request.locale, "Identity", "Identité", "الهوية", "شكون"),
          request.locale,
        ),
        request.locale,
      );
    }
    if (
      (hasPhrase(normalized, "help") ||
        hasPhrase(normalized, "what can you do") ||
        hasPhrase(normalized, "aide") ||
        hasPhrase(normalized, "مساعدة") ||
        hasPhrase(normalized, "عاوني")) &&
      searchKnowledge(request.message).length === 0
    ) {
      return applyLocale(
        prepared(
          line(
            request.locale,
            "I can build a museum tour, connect stored related entries, or write a learning plan. Ask about ELIZA, the transistor, penicillin, or the World Wide Web.",
            "Je peux construire une visite du musée, relier des fiches associées, ou écrire un plan d’apprentissage. Demandez ELIZA, le transistor, la pénicilline ou le World Wide Web.",
            "أستطيع بناء جولة في المتحف، أو ربط مدخلات مرتبطة مخزنة، أو كتابة خطة تعلم. اسأل عن ELIZA أو الترانزستور أو البنسلين أو World Wide Web.",
            "نقدر نسوي جولة في المتحف، ولا نربط بطاقات متخزنة، ولا نكتب خطة تعلم. اسأل على ELIZA ولا الترانزستور ولا البنسلين ولا World Wide Web.",
          ),
          line(request.locale, "Help", "Aide", "مساعدة", "عون"),
          request.locale,
        ),
        request.locale,
      );
    }
    const workflow = runWorkflow(
      request.message,
      previousEntry(request.recentMessages)?.id ?? null,
      request.locale,
      request.semanticHits,
    );
    const entries = workflow.entryIds.flatMap((id) => {
      const entry = getKnowledgeEntry(id);
      return entry ? [entry] : [];
    });
    const response: EngineResponse = {
      text: workflow.text,
      generation: 4,
      knowledgeEntryIds: workflow.entryIds,
      coverage: workflow.coverage,
      followUps: followUpsFor(request.locale, entries),
      sections: workflow.steps.map((step) => ({
        heading: step.name,
        body: step.detail,
        kind: "plan",
      })),
    };
    return applyLocale(response, request.locale);
  },
};
