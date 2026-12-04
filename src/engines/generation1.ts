import { generation1Bodies, generation1TopicNames } from "../i18n/generation1Copy.ts";
import { line } from "../i18n/line.ts";
import { museumReply, recordContinuation } from "../knowledge/museumAnswer.ts";
import { asksForExample, isCarryForward, namesDistinctEntry, previousEntry } from "./context.ts";
import {
  applyLocale,
  boundedRecent,
  findLastUserTopic,
  hasPhrase,
  normalizeMessage,
  topicLabel,
} from "./text.ts";
import { topicOrder, type TopicId } from "./topics.ts";
import type { EngineRequest, EngineResponse, Locale, ResponseEngine } from "./types.ts";

const topicPhrases: Record<TopicId, readonly string[]> = {
  "artificial-intelligence": [
    "artificial intelligence",
    "ai",
    "intelligence artificielle",
    "الذكاء الاصطناعي",
  ],
  turing: ["turing", "تورينغ", "تورينج"],
  eliza: ["eliza", "إليزا", "اليزا"],
  robot: ["robot", "robots", "robotics", "روبوت", "الروبوت", "روبو", "الروبو"],
  computer: ["computer", "computers", "ordinateur", "ordinateurs", "حاسوب", "الحاسوب", "كمبيوتر", "كومبيوتر"],
  internet: ["internet", "إنترنت", "الانترنت", "الإنترنت"],
};

const topicBodies: Record<TopicId, string> = {
  "artificial-intelligence":
    "Artificial intelligence is a name for machines doing tasks that often need human judgment. This is a prepared rule.",
  turing:
    "Turing is stored as a person who asked whether machine replies can imitate a person's replies. This rule does not contain the paper.",
  eliza:
    "ELIZA is stored as a program that replied by matching patterns. It did not understand the sentence.",
  robot:
    "Robot is stored as a machine that senses and acts. This rule does not name an inventor.",
  computer:
    "Computer is stored as a machine that follows stored instructions. This rule does not name an inventor.",
  internet:
    "Internet is stored as connected networks. This rule does not name an inventor.",
};

const identityPhrases = [
  "who are you",
  "what are you",
  "language model",
  "llm",
  "are you a model",
  "are you an ai",
  "are you ai",
  "are you intelligent",
  "are you a robot",
  "qui es tu",
  "qu est ce que tu es",
  "modèle de langue",
  "modele de langue",
  "من أنت",
  "ما أنت",
  "نموذج لغوي",
  "شكون نت",
  "شكون انت",
];

const helpPhrases = [
  "help",
  "what can you do",
  "how do you work",
  "aide",
  "que peux tu faire",
  "مساعدة",
  "ساعدني",
  "عاونّي",
  "عاوني",
];

const thanksPhrases = ["thank you", "thanks", "merci", "شكرا", "شكرًا", "بارك الله فيك"];

const greetingPhrases = [
  "hello",
  "hi",
  "hey",
  "good morning",
  "good afternoon",
  "good evening",
  "bonjour",
  "salut",
  "مرحبا",
  "السلام عليكم",
  "السلام",
  "اشحالك",
];

function matchesAny(normalized: string, phrases: readonly string[]): boolean {
  return phrases.some((phrase) => hasPhrase(normalized, phrase));
}

function topicsIn(normalized: string): TopicId[] {
  return topicOrder.filter((topic) => matchesAny(normalized, topicPhrases[topic]));
}

function matchTopic(text: string): TopicId | null {
  return topicsIn(normalizeMessage(text))[0] ?? null;
}

function namedTopic(locale: Locale, topic: TopicId): string {
  if (locale === "en") return topicLabel(topic);
  return generation1TopicNames[locale][topic];
}

function bodyFor(locale: Locale, topic: TopicId): string {
  if (locale === "en") return topicBodies[topic];
  return generation1Bodies[locale][topic];
}

function chips(locale: Locale, en: string[], fr: string[], ar: string[], mey: string[]): string[] {
  if (locale === "fr") return fr;
  if (locale === "ar") return ar;
  if (locale === "mey") return mey;
  return en;
}

function ruleReply(
  locale: Locale,
  rule: string,
  body: string,
  coverage: EngineResponse["coverage"],
  followUps?: string[],
): EngineResponse {
  const prefix = line(locale, "RULE MATCH", "RÈGLE", "قاعدة", "قاعدة طاحت");
  return {
    text: `${prefix}: ${rule}. ${body}`,
    generation: 1,
    knowledgeEntryIds: [],
    followUps,
    coverage,
  };
}

function respondToNormalized(normalized: string, request: EngineRequest): EngineResponse {
  const locale = request.locale;
  if (!normalized) {
    return {
      text: line(
        locale,
        "NO RULE MATCH. The message was empty.",
        "AUCUNE RÈGLE. Le message était vide.",
        "لا توجد قاعدة. كانت الرسالة فارغة.",
        "ما طاحت حتى قاعدة. الكلام كان خاوي.",
      ),
      generation: 1,
      knowledgeEntryIds: [],
      coverage: "not_found",
    };
  }

  if (matchesAny(normalized, identityPhrases)) {
    return ruleReply(
      locale,
      line(locale, "IDENTITY", "IDENTITÉ", "الهوية", "شكون"),
      line(
        locale,
        "I am a fixed rule list for this exhibit. I am not a language model, and I do not learn from your messages.",
        "Je suis une liste fixe de règles pour cette exposition. Je ne suis pas un modèle de langue, et je n’apprends pas de vos messages.",
        "أنا قائمة قواعد ثابتة لهذا المعرض. لست نموذجًا لغويًا، ولا أتعلم من رسائلك.",
        "أنا قائمة قواعد ثابتة لهاذ المعرض. ما نيش نموذج لغوي، وما نتعلمش من كلامك.",
      ),
      "partial",
      chips(locale, ["help"], ["aide"], ["مساعدة"], ["عاونّي"]),
    );
  }

  if (matchesAny(normalized, helpPhrases)) {
    const helpOnly = helpPhrases.some((phrase) => normalizeMessage(phrase) === normalized);
    if (!helpOnly) {
      const museum = museumReply(request.message, locale, 1);
      if (museum) return museum;
    }
    return ruleReply(
      locale,
      line(locale, "HELP", "AIDE", "مساعدة", "عون"),
      line(
        locale,
        "I can match greetings, thanks, help, and these topics: artificial intelligence, Turing, ELIZA, robots, computers, and the internet. If you say tell me more, I repeat the last topic. I do not search documents.",
        "Je peux reconnaître les salutations, les remerciements, l’aide, et ces sujets : l’intelligence artificielle, Turing, ELIZA, les robots, les ordinateurs et l’internet. Si vous dites dis-m’en plus, je répète le dernier sujet. Je ne cherche pas dans des documents.",
        "أستطيع مطابقة التحية والشكر وطلب المساعدة وهذه المواضيع: الذكاء الاصطناعي وTuring وELIZA والروبوتات والحواسيب والإنترنت. إذا قلت أخبرني المزيد، أكرر الموضوع الأخير. لا أبحث في وثائق.",
        "نقدر نطابق السلام والشكر والعون وهاذ المواضيع: الذكاء الاصطناعي وTuring وELIZA والروبو والحواسيب والإنترنت. إلا قلت زيد، نعاود الموضوع اللي فات. ما نفتشش في وثائق.",
      ),
      "partial",
      chips(
        locale,
        ["What is artificial intelligence?"],
        ["Qu’est-ce que l’intelligence artificielle ?"],
        ["ما هو الذكاء الاصطناعي؟"],
        ["شن هو الذكاء الاصطناعي؟"],
      ),
    );
  }

  const matched = topicsIn(normalized);
  if (matched.length > 0) {
    const selected = matched[0];
    if (!selected) {
      return ruleReply(locale, "EMPTY", line(locale, "No topic was stored.", "Aucun sujet n’a été enregistré.", "لم يُخزن موضوع.", "ما تخزن حتى موضوع."), "not_found");
    }
    const ignored = matched.slice(1);
    const ignoredSentence =
      ignored.length > 0
        ? line(
            locale,
            ` I stopped at the first matching rule and ignored: ${ignored.map((topic) => topicLabel(topic)).join(", ")}.`,
            ` Je me suis arrêté à la première règle et j’ai ignoré : ${ignored.map((topic) => namedTopic(locale, topic)).join(", ")}.`,
            ` توقفت عند أول قاعدة مطابقة وتجاهلت: ${ignored.map((topic) => namedTopic(locale, topic)).join("، ")}.`,
            ` وقفت عند أول قاعدة وخلّيت: ${ignored.map((topic) => namedTopic(locale, topic)).join("، ")}.`,
          )
        : "";
    const literalSentence =
      selected === "computer" && hasPhrase(normalized, "smart computer")
        ? line(
            locale,
            " The words SMART COMPUTER were classified only as COMPUTER.",
            " Les mots SMART COMPUTER ont été classés seulement comme COMPUTER.",
            " صُنفت الكلمات SMART COMPUTER على أنها COMPUTER فقط.",
            " الكلمات SMART COMPUTER تصنفات غير COMPUTER.",
          )
        : "";
    const ruleName =
      locale === "en"
        ? selected.toUpperCase()
        : line(locale, selected.toUpperCase(), selected.toUpperCase(), selected.toUpperCase(), selected.toUpperCase());
    return ruleReply(
      locale,
      ruleName,
      `${bodyFor(locale, selected)}${ignoredSentence}${literalSentence}`,
      "partial",
      chips(
        locale,
        ["tell me more", "help"],
        ["dis-m’en plus", "aide"],
        ["أخبرني المزيد", "مساعدة"],
        ["زيد", "عاونّي"],
      ),
    );
  }

  if (matchesAny(normalized, thanksPhrases)) {
    return ruleReply(
      locale,
      line(locale, "THANKS", "REMERCIEMENT", "شكر", "شكر"),
      line(
        locale,
        "Thank you is noted. I do not store a preference. Ask about a topic if you want a rule.",
        "Le remerciement est noté. Je ne garde pas de préférence. Demandez un sujet si vous voulez une règle.",
        "سُجّل الشكر. لا أخزن تفضيلًا. اسأل عن موضوع إذا أردت قاعدة.",
        "الشكر تسمع. ما نخزنش اختيار. اسأل على موضوع إلا تبي قاعدة.",
      ),
      "partial",
      chips(locale, ["help"], ["aide"], ["مساعدة"], ["عاونّي"]),
    );
  }

  if (matchesAny(normalized, greetingPhrases)) {
    return ruleReply(
      locale,
      line(locale, "GREETING", "SALUTATION", "تحية", "سلام"),
      line(
        locale,
        "Hello. I match your words to a fixed list. Ask for help to see the list.",
        "Bonjour. Je fais correspondre vos mots à une liste fixe. Demandez de l’aide pour voir la liste.",
        "مرحبا. أطابق كلماتك مع قائمة ثابتة. اطلب المساعدة لرؤية القائمة.",
        "السلام. نطابق كلامك مع قائمة ثابتة. قول عاونّي باش تشوف القائمة.",
      ),
      "partial",
      chips(locale, ["help"], ["aide"], ["مساعدة"], ["عاونّي"]),
    );
  }

  if (isCarryForward(request.message) && !namesDistinctEntry(request.message)) {
    const previous = findLastUserTopic(boundedRecent(request.recentMessages), matchTopic);
    if (!previous) {
      const remembered = previousEntry(request.recentMessages);
      if (remembered) {
        return recordContinuation(
          remembered,
          locale,
          1,
          asksForExample(request.message) ? "example" : normalized.includes("why") || normalized.includes("pourquoi") ? "importance" : "repeat",
        );
      }
      const museum = museumReply(request.message, locale, 1);
      if (museum) return museum;
      return ruleReply(
        locale,
        line(locale, "NO PREVIOUS TOPIC", "AUCUN SUJET PRÉCÉDENT", "لا موضوع سابق", "ما كاين موضوع فات"),
        line(
          locale,
          "Say tell me more only after a topic I already matched.",
          "Dites dis-m’en plus seulement après un sujet que j’ai déjà reconnu.",
          "قل أخبرني المزيد فقط بعد موضوع طابقته من قبل.",
          "قول زيد غير من بعد موضوع طابقتو من قبل.",
        ),
        "not_found",
        chips(locale, ["help"], ["aide"], ["مساعدة"], ["عاونّي"]),
      );
    }
    return ruleReply(
      locale,
      line(locale, "REPEAT", "RÉPÉTITION", "تكرار", "نعاود"),
      line(
        locale,
        `PREVIOUS TOPIC: ${topicLabel(previous)}. I am repeating the same rule. ${topicBodies[previous]}`,
        `SUJET PRÉCÉDENT : ${namedTopic("fr", previous)}. Je répète la même règle. ${bodyFor("fr", previous)}`,
        `الموضوع السابق: ${namedTopic("ar", previous)}. أكرر القاعدة نفسها. ${bodyFor("ar", previous)}`,
        `الموضوع اللي فات: ${namedTopic("mey", previous)}. نعاود نفس القاعدة. ${bodyFor("mey", previous)}`,
      ),
      "partial",
      chips(locale, ["help"], ["aide"], ["مساعدة"], ["عاونّي"]),
    );
  }

  const museum = museumReply(request.message, locale, 1);
  if (museum) return museum;

  return {
    text: line(
      locale,
      "NO RULE MATCH. I do not have a prepared rule for that. Ask for help to see the topics I can match.",
      "AUCUNE RÈGLE. Je n’ai pas de règle préparée pour cela. Demandez de l’aide pour voir les sujets que je peux reconnaître.",
      "لا توجد قاعدة. ليس لدي قاعدة معدة لذلك. اطلب المساعدة لرؤية المواضيع التي أستطيع مطابقتها.",
      "ما طاحت حتى قاعدة. ما عنديش قاعدة جاهزة لهاذ الشي. قول عاونّي باش تشوف المواضيع اللي نقدر نطابق.",
    ),
    generation: 1,
    knowledgeEntryIds: [],
    followUps: chips(locale, ["help"], ["aide"], ["مساعدة"], ["عاونّي"]),
    coverage: "not_found",
  };
}

export const generation1: ResponseEngine = {
  generation: 1,
  respond(request) {
    const normalized = normalizeMessage(request.message);
    return applyLocale(respondToNormalized(normalized, request), request.locale);
  },
};
