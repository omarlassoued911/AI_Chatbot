import { generation2Answers, generation2Comparisons } from "../i18n/generation2Copy.ts";
import { generation1TopicNames } from "../i18n/generation1Copy.ts";
import { line } from "../i18n/line.ts";
import { citeSources, fictionLabel, isFictional } from "../knowledge/epistemic.ts";
import { museumReply, recordContinuation } from "../knowledge/museumAnswer.ts";
import { getKnowledgeEntry, namedEntries } from "../knowledge/search.ts";
import { entryDisplayTitle, entryField } from "../knowledge/view.ts";
import { asksForExample, isCarryForward, namesDistinctEntry, previousEntry } from "./context.ts";
import {
  applyLocale,
  findLastUserTopic,
  hasPhrase,
  normalizeMessage,
  topicLabel,
} from "./text.ts";
import { topicOrder, type TopicId } from "./topics.ts";
import type {
  EngineRequest,
  EngineResponse,
  EngineSection,
  Locale,
  ResponseEngine,
} from "./types.ts";

type Intent =
  | "definition"
  | "explanation"
  | "history"
  | "comparison"
  | "importance"
  | "followUp"
  | "greeting"
  | "help"
  | "thanks"
  | "identity";

type ContentIntent = "definition" | "explanation" | "history" | "comparison" | "importance";

const contentIntents: readonly ContentIntent[] = [
  "definition",
  "explanation",
  "history",
  "comparison",
  "importance",
];

const intentLabels: Record<ContentIntent, string> = {
  definition: "Definition",
  explanation: "Explanation",
  history: "History",
  comparison: "Comparison",
  importance: "Importance",
};

const cues: readonly { intent: Intent; phrase: string; weight: number }[] = [
  { intent: "definition", phrase: "what is", weight: 2 },
  { intent: "definition", phrase: "what's", weight: 2 },
  { intent: "definition", phrase: "what are", weight: 2 },
  { intent: "definition", phrase: "define", weight: 2 },
  { intent: "definition", phrase: "definition", weight: 2 },
  { intent: "definition", phrase: "meaning", weight: 1 },
  { intent: "explanation", phrase: "explain", weight: 2 },
  { intent: "explanation", phrase: "how does", weight: 2 },
  { intent: "explanation", phrase: "how do", weight: 2 },
  { intent: "explanation", phrase: "how did", weight: 2 },
  { intent: "history", phrase: "history", weight: 2 },
  { intent: "history", phrase: "who invented", weight: 2 },
  { intent: "history", phrase: "who created", weight: 2 },
  { intent: "history", phrase: "who made", weight: 2 },
  { intent: "history", phrase: "origin", weight: 1 },
  { intent: "history", phrase: "when", weight: 1 },
  { intent: "comparison", phrase: "compare", weight: 2 },
  { intent: "comparison", phrase: "difference", weight: 2 },
  { intent: "comparison", phrase: "versus", weight: 2 },
  { intent: "comparison", phrase: "vs", weight: 2 },
  { intent: "importance", phrase: "why does", weight: 2 },
  { intent: "importance", phrase: "why is", weight: 2 },
  { intent: "importance", phrase: "why are", weight: 2 },
  { intent: "importance", phrase: "important", weight: 2 },
  { intent: "importance", phrase: "importance", weight: 2 },
  { intent: "importance", phrase: "matter", weight: 1 },
  { intent: "importance", phrase: "impact", weight: 2 },
  { intent: "followUp", phrase: "tell me more", weight: 3 },
  { intent: "followUp", phrase: "go on", weight: 2 },
  { intent: "followUp", phrase: "what else", weight: 2 },
  { intent: "followUp", phrase: "elaborate", weight: 2 },
  { intent: "followUp", phrase: "and then", weight: 2 },
  { intent: "followUp", phrase: "continue", weight: 2 },
  { intent: "greeting", phrase: "hello", weight: 2 },
  { intent: "greeting", phrase: "hi", weight: 1 },
  { intent: "greeting", phrase: "hey", weight: 1 },
  { intent: "help", phrase: "help", weight: 2 },
  { intent: "help", phrase: "what can you do", weight: 3 },
  { intent: "thanks", phrase: "thank you", weight: 2 },
  { intent: "thanks", phrase: "thanks", weight: 2 },
  { intent: "identity", phrase: "who are you", weight: 3 },
  { intent: "identity", phrase: "what are you", weight: 3 },
  { intent: "identity", phrase: "language model", weight: 3 },
  { intent: "identity", phrase: "llm", weight: 3 },
  { intent: "identity", phrase: "are you a model", weight: 3 },
  { intent: "identity", phrase: "are you an ai", weight: 3 },
  { intent: "identity", phrase: "are you ai", weight: 3 },
  { intent: "definition", phrase: "qu est ce", weight: 2 },
  { intent: "definition", phrase: "c est quoi", weight: 2 },
  { intent: "definition", phrase: "ما هو", weight: 2 },
  { intent: "definition", phrase: "ما هي", weight: 2 },
  { intent: "definition", phrase: "شن هو", weight: 2 },
  { intent: "definition", phrase: "شن هي", weight: 2 },
  { intent: "definition", phrase: "اشنو", weight: 2 },
  { intent: "explanation", phrase: "explique", weight: 2 },
  { intent: "explanation", phrase: "اشرح", weight: 2 },
  { intent: "explanation", phrase: "فسر", weight: 2 },
  { intent: "explanation", phrase: "كيفاش", weight: 2 },
  { intent: "history", phrase: "histoire", weight: 2 },
  { intent: "history", phrase: "تاريخ", weight: 2 },
  { intent: "history", phrase: "متى", weight: 1 },
  { intent: "comparison", phrase: "comparer", weight: 2 },
  { intent: "comparison", phrase: "différence", weight: 2 },
  { intent: "comparison", phrase: "قارن", weight: 2 },
  { intent: "comparison", phrase: "الفرق", weight: 2 },
  { intent: "importance", phrase: "pourquoi", weight: 2 },
  { intent: "importance", phrase: "لماذا", weight: 2 },
  { intent: "importance", phrase: "أهمية", weight: 2 },
  { intent: "importance", phrase: "علاش", weight: 2 },
  { intent: "followUp", phrase: "dis m en plus", weight: 3 },
  { intent: "followUp", phrase: "المزيد", weight: 2 },
  { intent: "followUp", phrase: "أكمل", weight: 2 },
  { intent: "followUp", phrase: "زيد", weight: 2 },
  { intent: "followUp", phrase: "كمل", weight: 2 },
  { intent: "greeting", phrase: "bonjour", weight: 2 },
  { intent: "greeting", phrase: "salut", weight: 2 },
  { intent: "greeting", phrase: "مرحبا", weight: 2 },
  { intent: "greeting", phrase: "السلام", weight: 2 },
  { intent: "greeting", phrase: "اشحالك", weight: 2 },
  { intent: "help", phrase: "aide", weight: 2 },
  { intent: "help", phrase: "مساعدة", weight: 2 },
  { intent: "help", phrase: "عاونّي", weight: 2 },
  { intent: "help", phrase: "عاوني", weight: 2 },
  { intent: "thanks", phrase: "merci", weight: 2 },
  { intent: "thanks", phrase: "شكرا", weight: 2 },
  { intent: "identity", phrase: "qui es tu", weight: 3 },
  { intent: "identity", phrase: "من أنت", weight: 3 },
  { intent: "identity", phrase: "شكون نت", weight: 3 },
  { intent: "identity", phrase: "شكون انت", weight: 3 },
];

const topicCues: readonly { id: TopicId; phrase: string; weight: number }[] = [
  { id: "artificial-intelligence", phrase: "artificial intelligence", weight: 3 },
  { id: "artificial-intelligence", phrase: "machine intelligence", weight: 3 },
  { id: "artificial-intelligence", phrase: "ai", weight: 2 },
  { id: "turing", phrase: "turing test", weight: 3 },
  { id: "turing", phrase: "alan turing", weight: 3 },
  { id: "turing", phrase: "imitation game", weight: 3 },
  { id: "turing", phrase: "turing", weight: 2 },
  { id: "eliza", phrase: "weizenbaum", weight: 3 },
  { id: "eliza", phrase: "eliza", weight: 2 },
  { id: "robot", phrase: "robotics", weight: 2 },
  { id: "robot", phrase: "robots", weight: 2 },
  { id: "robot", phrase: "robot", weight: 2 },
  { id: "robot", phrase: "automaton", weight: 2 },
  { id: "computer", phrase: "computers", weight: 2 },
  { id: "computer", phrase: "computer", weight: 2 },
  { id: "computer", phrase: "computing", weight: 1 },
  { id: "internet", phrase: "world wide web", weight: 3 },
  { id: "internet", phrase: "arpanet", weight: 3 },
  { id: "internet", phrase: "internet", weight: 2 },
  { id: "artificial-intelligence", phrase: "intelligence artificielle", weight: 3 },
  { id: "artificial-intelligence", phrase: "الذكاء الاصطناعي", weight: 3 },
  { id: "turing", phrase: "تورينغ", weight: 2 },
  { id: "turing", phrase: "تورينج", weight: 2 },
  { id: "eliza", phrase: "إليزا", weight: 2 },
  { id: "eliza", phrase: "اليزا", weight: 2 },
  { id: "robot", phrase: "روبوت", weight: 2 },
  { id: "robot", phrase: "روبو", weight: 2 },
  { id: "computer", phrase: "ordinateur", weight: 2 },
  { id: "computer", phrase: "ordinateurs", weight: 2 },
  { id: "computer", phrase: "حاسوب", weight: 2 },
  { id: "computer", phrase: "كمبيوتر", weight: 2 },
  { id: "internet", phrase: "إنترنت", weight: 2 },
  { id: "internet", phrase: "الانترنت", weight: 2 },
];

const limit =
  "Fixed template from weighted keyword rules. This is not a machine-learning model, and no document was retrieved.";

const answers: Record<
  TopicId,
  Record<"definition" | "explanation" | "history" | "importance" | "more", string>
> = {
  "artificial-intelligence": {
    definition:
      "Artificial intelligence is the field concerned with machines that perform tasks which often require human judgment, such as recognizing patterns, searching for a decision, or replying to language. It includes many methods, not one technique.",
    explanation:
      "A system built for one of those tasks follows a method its designers chose: rules, search, a statistical model, or a combination. The method limits what the system can do. Generation 2 only scores words and fills a template.",
    history:
      'The name "artificial intelligence" was proposed for the 1956 Dartmouth Summer Research Project by John McCarthy, with Marvin Minsky, Nathaniel Rochester, and Claude Shannon among the organizers. Research on logic, calculation, and learning is older and involved many people. The meeting is a milestone for the name, not the invention of thinking machines by one person.',
    importance:
      "The field matters because automated decisions now sit inside ordinary tools, and the method behind an answer changes how much trust it deserves. A rule list and a statistical model do not warrant the same kind of confidence.",
    more:
      "Continuing the previous topic: artificial intelligence. The Dartmouth name became a research banner. Later work used different methods, including rules, search, and statistical learning. Those methods do not share one definition of intelligence.",
  },
  turing: {
    definition:
      'Alan Turing was a mathematician who asked how to judge machine behavior. In his 1950 paper "Computing Machinery and Intelligence," published in the journal Mind, he described an imitation game in which a person tries to tell a machine and a human apart from written replies.',
    explanation:
      "The imitation game does not look inside a machine. It compares replies a person can see. A similar-looking reply would not, by itself, show that a machine understands.",
    history:
      "Turing published that paper in Mind in 1950. He did not found the later field of artificial intelligence alone, and the paper is an argument about a test, not a working chat program.",
    importance:
      "The paper still matters because it separates observable behavior from claims about inner understanding. That distinction is useful when a program produces fluent text.",
    more:
      "Continuing the previous topic: Turing. The imitation game is a test of replies, not a blueprint for ELIZA or for later text systems. It also left room for disagreement about whether the test measures the right thing.",
  },
  eliza: {
    definition:
      "ELIZA was a program written by Joseph Weizenbaum at MIT in the mid-1960s. It transformed a person's sentences with pattern-matching rules, including a script that echoed them in the style of a Rogerian therapist. It did not understand the words.",
    explanation:
      "ELIZA looked for patterns and filled a prepared sentence. If no pattern matched, it could use a generic prompt. The same pattern produced the same kind of answer because the reply was assembled from rules.",
    history:
      'Weizenbaum described ELIZA in the 1966 Communications of the ACM article "ELIZA — a computer program for the study of natural language communication between man and machine." The program belongs to the 1960s, earlier than this exhibit\'s 2006 starting point.',
    importance:
      "ELIZA matters because some people read understanding into a procedure that only rearranged their own words. Weizenbaum treated that reaction as a warning about trust in machine replies.",
    more:
      "Continuing the previous topic: ELIZA. The therapist script is the famous part, not the whole program. Other scripts were possible. None of them gave the program a model of the world; they added patterns.",
  },
  robot: {
    definition:
      "A robot is a machine built to sense something about its surroundings and to move or act. The word is often traced to Karel Čapek's 1920 play R.U.R. The machines themselves come from many designers, not one inventor.",
    explanation:
      "A robot needs some way to act, some sensing, and a control method. That method may be a fixed sequence or a later form of decision making. The word alone does not say which method is inside.",
    history:
      "Čapek's play popularized the word robot in 1920. Later industrial and research machines were built by many groups. No single year turns that history into one invention.",
    importance:
      "Robots matter when a machine's action affects the physical world. A wrong move is different from a wrong sentence, so the control method has to be examined, not just the label.",
    more:
      "Continuing the previous topic: robots. Calling a program a robot does not mean it has a body. In this exhibit the word is reserved for machines that act, not for a chat rule list.",
  },
  computer: {
    definition:
      "A computer, in the modern sense, is a machine that stores instructions and data and carries out those instructions. No single person invented it. Several 1930s and 1940s projects built programmable machines.",
    explanation:
      "The machine reads an instruction, changes stored data or its next step, and repeats. What looks like judgment is the result of those steps and of instructions people wrote.",
    history:
      "Programmable computing machines were built in several countries in the 1930s and 1940s, by teams rather than by one inventor. Earlier devices had already mechanized calculation. Historians still debate priority, so this template names no single inventor.",
    importance:
      "Computers matter here because every generation of this exhibit is a procedure running on one. The procedure can be a short rule list or a later statistical system.",
    more:
      "Continuing the previous topic: computers. Stored instructions are the important break from a machine that can only do one fixed calculation. This template does not award that step to one name.",
  },
  internet: {
    definition:
      "The internet is a network of networks that passes data using shared protocols. It was not created by one person. A widely cited predecessor is ARPANET, a United States research network that began operating in 1969.",
    explanation:
      "Computers agree on addresses and on how to split and forward data. Those agreements, not one central machine, let different networks pass messages.",
    history:
      "ARPANET's first nodes were operating by 1969. The broader internet took shape later, as more networks adopted common protocols. The work involved many researchers and organizations. 1969 is a research-network milestone, not the birthday of the whole internet.",
    importance:
      "The internet matters because it lets programs and people exchange information at a distance. This exhibit does not use a remote service to write its replies.",
    more:
      "Continuing the previous topic: the internet. ARPANET is a predecessor, not a synonym for today's internet. Treating 1969 as the whole story would skip later protocol and network work.",
  },
};

const comparisonPoints: Record<TopicId, string> = {
  "artificial-intelligence":
    "Artificial intelligence names a field with many methods.",
  turing: "Turing's 1950 paper describes a test of written replies.",
  eliza: "ELIZA is a 1960s program that rearranged sentences with rules.",
  robot: "Robots are machines that sense and act.",
  computer: "Computers carry out stored instructions.",
  internet: "The internet connects networks through shared protocols.",
};

const topicRecordIds: Partial<Record<TopicId, string>> = {
  turing: "turing-1950",
  eliza: "eliza",
  robot: "shakey",
  computer: "eniac",
  internet: "arpanet",
};

function emptyScores(): Record<Intent, number> {
  return {
    definition: 0,
    explanation: 0,
    history: 0,
    comparison: 0,
    importance: 0,
    followUp: 0,
    greeting: 0,
    help: 0,
    thanks: 0,
    identity: 0,
  };
}

function scoreIntents(normalized: string): Record<Intent, number> {
  const scores = emptyScores();
  for (const cue of cues) {
    if (hasPhrase(normalized, cue.phrase)) scores[cue.intent] += cue.weight;
  }
  return scores;
}

function scoreTopics(normalized: string): TopicId[] {
  const totals = new Map<TopicId, number>();
  for (const cue of topicCues) {
    if (!hasPhrase(normalized, cue.phrase)) continue;
    totals.set(cue.id, (totals.get(cue.id) ?? 0) + cue.weight);
  }
  return [...totals.entries()]
    .sort((left, right) => {
      const byScore = right[1] - left[1];
      if (byScore !== 0) return byScore;
      return topicOrder.indexOf(left[0]) - topicOrder.indexOf(right[0]);
    })
    .map(([topic]) => topic);
}

function matchTopic(text: string): TopicId | null {
  return scoreTopics(normalizeMessage(text))[0] ?? null;
}

function leadingContent(scores: Record<Intent, number>): ContentIntent[] {
  const ranked = contentIntents
    .map((intent) => ({ intent, score: scores[intent] }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score || left.intent.localeCompare(right.intent));
  const top = ranked[0];
  if (!top) return [];
  return ranked.filter((item) => item.score === top.score).map((item) => item.intent);
}

function sections(locale: Locale, intent: string, topic: string): EngineSection[] {
  return [
    { heading: line(locale, "Intent", "Intention", "القصد", "اشنو تبي"), body: intent, kind: "fact" },
    { heading: line(locale, "Topic", "Sujet", "الموضوع", "الكلام على"), body: topic, kind: "fact" },
    {
      heading: line(locale, "Limit", "Limite", "الحد", "وين نوقفو"),
      body: line(
        locale,
        limit,
        "Modèle fixe issu de règles de mots pondérés. Ce n’est pas un modèle d’apprentissage automatique, et aucun document n’a été retrouvé.",
        "قالب ثابت من قواعد كلمات موزونة. هذا ليس نموذج تعلم آلي، ولم يُسترجع أي وثيقة.",
        "قالب ثابت من قواعد كلمات موزونة. ما هوش تعلم آلي، وما جبنا حتى وثيقة.",
      ),
      kind: "fact",
    },
  ];
}

function reply(
  locale: Locale,
  text: string,
  coverage: EngineResponse["coverage"],
  intent: string,
  topic: string,
  followUps?: string[],
): EngineResponse {
  return {
    text,
    generation: 2,
    knowledgeEntryIds: [],
    followUps,
    sections: sections(locale, intent, topic),
    coverage,
  };
}

function chips(locale: Locale, en: string[], fr: string[], ar: string[], mey: string[]): string[] {
  if (locale === "fr") return fr;
  if (locale === "ar") return ar;
  if (locale === "mey") return mey;
  return en;
}

function topicName(locale: Locale, topic: TopicId): string {
  return locale === "en" ? topicLabel(topic) : generation1TopicNames[locale][topic];
}

function answerOf(
  locale: Locale,
  topic: TopicId,
  kind: "definition" | "explanation" | "history" | "importance" | "more",
): string {
  if (locale === "en") return answers[topic][kind];
  return generation2Answers[locale][topic][kind];
}

function comparisonOf(locale: Locale, topic: TopicId): string {
  if (locale === "en") return comparisonPoints[topic];
  return generation2Comparisons[locale][topic];
}

function topicPairComparison(locale: Locale, first: TopicId, second: TopicId): EngineResponse {
  const english = `${topicLabel(first)} and ${topicLabel(second)} answer different questions. ${comparisonPoints[first]} ${comparisonPoints[second]} This template does not rank them.`;
  const pair = `${topicName(locale, first)} / ${topicName(locale, second)}`;
  return reply(
    locale,
    locale === "en"
      ? english
      : line(
          locale,
          english,
          `${topicName(locale, first)} et ${topicName(locale, second)} répondent à des questions différentes. ${comparisonOf(locale, first)} ${comparisonOf(locale, second)} Ce modèle ne les classe pas.`,
          `${topicName(locale, first)} و${topicName(locale, second)} يجيبان عن سؤالين مختلفين. ${comparisonOf(locale, first)} ${comparisonOf(locale, second)} هذا القالب لا يرتبهما.`,
          `${topicName(locale, first)} و${topicName(locale, second)} يجاوبو على أسئلة مختلفة. ${comparisonOf(locale, first)} ${comparisonOf(locale, second)} هاذ القالب ما يرتبهمش.`,
        ),
    "partial",
    line(locale, "Comparison", "Comparaison", "مقارنة", "مقارنة"),
    locale === "en" ? `${topicLabel(first)} and ${topicLabel(second)}` : pair,
    topicFollowUps(first, locale),
  );
}

function mixedTopicComparison(request: EngineRequest, topics: readonly TopicId[]): EngineResponse | null {
  const topic = topics[0];
  if (!topic || topics.length >= 2) return null;
  const ownId = topicRecordIds[topic];
  const other = namedEntries(request.message, 3).find((entry) => entry.id !== ownId);
  if (!other) return null;
  const locale = request.locale;
  const topicSentence = comparisonOf(locale, topic);
  const otherTitle = locale === "en" ? other.title : entryDisplayTitle(other, locale);
  const otherSummary = locale === "en" ? other.summary : entryField(other, locale, "summary");
  const notice = isFictional(other) ? `${fictionLabel(locale)} ` : "";
  const citation = citeSources(other, locale);
  const preparedName = topicName(locale, topic);
  const english = `${topicLabel(topic)} and ${other.title} are compared from what Generation 2 can read. ${comparisonPoints[topic]} ${notice}${other.title} (${other.yearLabel}): ${other.summary} ${citation} The prepared sentence is a fixed template. The other sentences are copied from the local record. Putting them together does not rank them or turn one into the cause of the other.`;
  const text =
    locale === "en"
      ? english
      : line(
          locale,
          english,
          `${preparedName} et ${otherTitle} sont comparés à partir de ce que la génération 2 peut lire. ${topicSentence} ${notice}${otherTitle} (${other.yearLabel}) : ${otherSummary} ${citation} La phrase préparée est un modèle fixe. Les autres phrases sont copiées de la fiche locale. Les mettre ensemble ne les classe pas et ne fait pas de l’un la cause de l’autre.`,
          `${preparedName} و${otherTitle} يُقارنان مما يستطيع الجيل 2 قراءته. ${topicSentence} ${notice}${otherTitle} (${other.yearLabel}): ${otherSummary} ${citation} الجملة المعدة قالب ثابت. الجمل الأخرى منسوخة من السجل المحلي. وضعهما معًا لا يرتبهما ولا يجعل أحدهما سبب الآخر.`,
          `${preparedName} و${otherTitle} يتقارنو من اللي الجيل 2 يقدر يقراه. ${topicSentence} ${notice}${otherTitle} (${other.yearLabel}): ${otherSummary} ${citation} الجملة الجاهزة قالب ثابت. الجمل الأخرى منسوخة من البطاقة المحلية. حطهم مع بعض ما يرتبهمش وما يخليش واحد سبب الآخر.`,
        );
  const own = ownId ? getKnowledgeEntry(ownId) : undefined;
  const intent = line(locale, "Comparison", "Comparaison", "مقارنة", "مقارنة");
  return {
    text,
    generation: 2,
    knowledgeEntryIds: [own?.id, other.id].filter((id): id is string => Boolean(id)),
    followUps: topicFollowUps(topic, locale),
    sections: [
      { heading: intent, body: text, kind: "fact" },
      {
        heading: line(locale, "Limit", "Limite", "الحد", "وين نوقفو"),
        body: line(
          locale,
          "The prepared topic uses a fixed template. The other side is copied from the local record and cites its stored source. This comparison does not rank the two sides or treat one as the cause of the other.",
          "Le sujet préparé utilise un modèle fixe. L’autre côté est copié de la fiche locale et cite sa source stockée. Cette comparaison ne classe pas les deux côtés et ne traite pas l’un comme la cause de l’autre.",
          "الموضوع المعد يستخدم قالبًا ثابتًا. الجانب الآخر منسوخ من السجل المحلي ويذكر مصدره المخزن. هذه المقارنة لا ترتب الجانبين ولا تعامل أحدهما كسبب للآخر.",
          "الموضوع الجاهز قالب ثابت. الجنب الآخر منسوخ من البطاقة المحلية ويذكر المصدر المتخزن. هاذ المقارنة ما ترتبش الجنبين وما تخليش واحد سبب الآخر.",
        ),
        kind: "fact",
      },
    ],
    coverage: "partial",
  };
}

function topicFollowUps(topic: TopicId, locale: Locale): string[] {
  const label = topicName(locale, topic);
  if (locale === "en") {
    const importance =
      topic === "robot" || topic === "computer"
        ? `importance of ${label}`
        : `Why does ${label} matter?`;
    return [`history of ${label}`, importance];
  }
  return [
    line(locale, "", `histoire de ${label}`, `تاريخ ${label}`, `تاريخ ${label}`),
    line(locale, "", `Pourquoi ${label} compte`, `لماذا يهم ${label}`, `علاش ${label} يهم`),
  ].filter((item) => item.length > 0);
}

function contentName(locale: Locale, intent: ContentIntent): string {
  const english = intentLabels[intent].toLowerCase();
  return line(
    locale,
    english,
    intent === "definition"
      ? "définition"
      : intent === "explanation"
        ? "explication"
        : intent === "history"
          ? "histoire"
          : intent === "comparison"
            ? "comparaison"
            : "importance",
    intent === "definition"
      ? "تعريف"
      : intent === "explanation"
        ? "شرح"
        : intent === "history"
          ? "تاريخ"
          : intent === "comparison"
            ? "مقارنة"
            : "أهمية",
    intent === "definition"
      ? "تعريف"
      : intent === "explanation"
        ? "تفسير"
        : intent === "history"
          ? "تاريخ"
          : intent === "comparison"
            ? "مقارنة"
            : "أهمية",
  );
}

function continueRecord(
  request: EngineRequest,
  locale: EngineRequest["locale"],
  kind: "importance" | "example" | "more",
): EngineResponse | null {
  if (!isCarryForward(request.message)) return null;
  const remembered = previousEntry(request.recentMessages);
  if (!remembered || namesDistinctEntry(request.message, remembered)) return null;
  return recordContinuation(remembered, locale, 2, kind);
}

function respondToNormalized(normalized: string, request: EngineRequest): EngineResponse {
  const locale = request.locale;
  if (!normalized) {
    return {
      text: line(
        locale,
        "The message was empty, so I did not classify an intent.",
        "Le message était vide, donc je n’ai pas classé d’intention.",
        "كانت الرسالة فارغة، لذلك لم أصنف قصدًا.",
        "الكلام كان خاوي، لهاذا ما صنفت حتى قصد.",
      ),
      generation: 2,
      knowledgeEntryIds: [],
      coverage: "not_found",
    };
  }

  const scores = scoreIntents(normalized);
  const topics = scoreTopics(normalized);
  const content = leadingContent(scores);
  const topContent = Math.max(...contentIntents.map((intent) => scores[intent]));

  const noneNamed = line(locale, "None named", "Aucun sujet nommé", "لم يُسمَّ موضوع", "ما تسمى حتى موضوع");

  if (scores.identity >= 3 && scores.identity > topContent && scores.identity >= scores.followUp) {
    return reply(
      locale,
      line(
        locale,
        "I classify words and fill a prepared template. I am not a language model, I do not learn from this chat, and I do not search documents.",
        "Je classe des mots et je remplis un modèle préparé. Je ne suis pas un modèle de langue, je n’apprends pas de cette conversation, et je ne cherche pas dans des documents.",
        "أصنف الكلمات وأملأ قالبًا معدًا. لست نموذجًا لغويًا، ولا أتعلم من هذه المحادثة، ولا أبحث في وثائق.",
        "نصنف الكلمات ونعمرو قالب جاهز. ما نيش نموذج لغوي، وما نتعلمش من هاذ الهدرة، وما نفتشش في وثائق.",
      ),
      "partial",
      line(locale, "Identity", "Identité", "الهوية", "شكون"),
      line(locale, "This exhibit", "Cette exposition", "هذا المعرض", "هاذ المعرض"),
      chips(locale, ["help", "What is ELIZA?"], ["aide", "Qu’est-ce qu’ELIZA ?"], ["مساعدة", "ما هو ELIZA؟"], ["عاونّي", "شن هو ELIZA؟"]),
    );
  }

  if (scores.help > topContent && scores.help >= scores.followUp && topics.length === 0) {
    return reply(
      locale,
      line(
        locale,
        "I score a message against prepared intents: definition, explanation, history, comparison, importance, and a short follow-up. The score is a weight on phrases and synonyms. It is not a machine-learning classifier. I can use the recent topic when the new message is only a follow-up.",
        "Je note un message selon des intentions préparées : définition, explication, histoire, comparaison, importance, et une courte suite. La note est un poids sur des expressions et des synonymes. Ce n’est pas un classifieur d’apprentissage automatique. Je peux utiliser le sujet récent quand le nouveau message n’est qu’une suite.",
        "أقيس الرسالة مقابل مقاصد معدة: تعريف، وشرح، وتاريخ، ومقارنة، وأهمية، ومتابعة قصيرة. القياس وزن على عبارات ومرادفات. ليس مصنف تعلم آلي. أستطيع استعمال الموضوع الأخير حين تكون الرسالة الجديدة متابعة فقط.",
        "نقيسو الكلام على مقاصد جاهزة: تعريف، وتفسير، وتاريخ، ومقارنة، وأهمية، وتكملة قصيرة. القياس وزن على عبارات. ما هوش تعلم آلي. نقدر نستعمل الموضوع اللي فات إلا كان الكلام الجديد تكملة بس.",
      ),
      "partial",
      line(locale, "Help", "Aide", "مساعدة", "عون"),
      noneNamed,
      chips(
        locale,
        ["What is ELIZA?", "Compare Turing and ELIZA"],
        ["Qu’est-ce qu’ELIZA ?", "Comparer Turing et ELIZA"],
        ["ما هو ELIZA؟", "قارن Turing وELIZA"],
        ["شن هو ELIZA؟", "قارن Turing وELIZA"],
      ),
    );
  }

  if (scores.thanks > topContent && topics.length === 0 && scores.followUp === 0) {
    return reply(
      locale,
      line(
        locale,
        "You are welcome. Name a topic, or ask for a definition, a history, a comparison, or why it matters.",
        "Je vous en prie. Nommez un sujet, ou demandez une définition, une histoire, une comparaison, ou pourquoi cela compte.",
        "على الرحب. سمِّ موضوعًا، أو اطلب تعريفًا أو تاريخًا أو مقارنة أو سبب الأهمية.",
        "على الرحب. سمي موضوع، ولا اسأل على تعريف ولا تاريخ ولا مقارنة ولا علاش يهم.",
      ),
      "partial",
      line(locale, "Thanks", "Remerciement", "شكر", "شكر"),
      noneNamed,
      chips(
        locale,
        ["What is artificial intelligence?"],
        ["Qu’est-ce que l’intelligence artificielle ?"],
        ["ما هو الذكاء الاصطناعي؟"],
        ["شن هو الذكاء الاصطناعي؟"],
      ),
    );
  }

  if (
    scores.greeting > 0 &&
    content.length === 0 &&
    topics.length === 0 &&
    scores.followUp === 0
  ) {
    return reply(
      locale,
      line(
        locale,
        "Hello. Ask for a definition, a history, a comparison, or why a topic matters. A short follow-up such as tell me more uses the previous topic.",
        "Bonjour. Demandez une définition, une histoire, une comparaison, ou pourquoi un sujet compte. Une courte suite comme dis-m’en plus utilise le sujet précédent.",
        "مرحبا. اطلب تعريفًا أو تاريخًا أو مقارنة أو سبب أهمية موضوع. متابعة قصيرة مثل أخبرني المزيد تستعمل الموضوع السابق.",
        "السلام. اسأل على تعريف، ولا على التاريخ، ولا على مقارنة، ولا علاش الموضوع يهم. تكملة قصيرة كيما زيد تستعمل الموضوع اللي فات.",
      ),
      "partial",
      line(locale, "Greeting", "Salutation", "تحية", "سلام"),
      noneNamed,
      chips(
        locale,
        ["What is artificial intelligence?"],
        ["Qu’est-ce que l’intelligence artificielle ?"],
        ["ما هو الذكاء الاصطناعي؟"],
        ["شن هو الذكاء الاصطناعي؟"],
      ),
    );
  }

  if (content.length >= 2 && content.includes("comparison")) {
    const museumComparison = museumReply(request.message, locale, 2);
    if (museumComparison && museumComparison.knowledgeEntryIds.length >= 2) return museumComparison;
    const [firstTopic, secondTopic] = topics;
    if (firstTopic && secondTopic) return topicPairComparison(locale, firstTopic, secondTopic);
    const mixed = mixedTopicComparison(request, topics);
    if (mixed) return mixed;
  }

  if (content.length >= 2) {
    const topic = topics[0];
    const names =
      locale === "en"
        ? content.map((intent) => intentLabels[intent].toLowerCase()).join(" and ")
        : content.map((intent) => contentName(locale, intent)).join(locale === "fr" ? " et " : " و");
    const topicText =
      locale === "en"
        ? topic
          ? ` for ${topicLabel(topic)}`
          : ""
        : topic
          ? line(
              locale,
              "",
              ` pour ${topicName(locale, topic)}`,
              ` لـ ${topicName(locale, topic)}`,
              ` على ${topicName(locale, topic)}`,
            )
          : "";
    const englishTie = `I see two intents at the same score: ${names}${topicText}. Say which one you want. You can name a topic such as Turing, ELIZA, or artificial intelligence.`;
    return reply(
      locale,
      locale === "en"
        ? englishTie
        : line(
            locale,
            englishTie,
            `Je vois deux intentions au même score : ${names}${topicText}. Dites laquelle vous voulez. Vous pouvez nommer un sujet comme Turing, ELIZA ou l’intelligence artificielle.`,
            `أرى قصدين بالدرجة نفسها: ${names}${topicText}. قل أيهما تريد. يمكنك تسمية موضوع مثل Turing أو ELIZA أو الذكاء الاصطناعي.`,
            `نشوف قصدين بنفس الدرجة: ${names}${topicText}. قول اشنو تبي. تقدر تسمي موضوع كيما Turing ولا ELIZA ولا الذكاء الاصطناعي.`,
          ),
      "partial",
      line(locale, "Needs clarification", "Précision demandée", "يحتاج توضيحًا", "نحتاج توضيح"),
      topic ? topicName(locale, topic) : noneNamed,
      chips(
        locale,
        ["What is ELIZA?", "history of Turing"],
        ["Qu’est-ce qu’ELIZA ?", "histoire de Turing"],
        ["ما هو ELIZA؟", "تاريخ Turing"],
        ["شن هو ELIZA؟", "تاريخ Turing"],
      ),
    );
  }

  const selectedIntent = content[0];
  if (selectedIntent === "comparison") {
    const [first, second] = topics;
    if (first && second) return topicPairComparison(locale, first, second);
    if (first) {
      const mixed = mixedTopicComparison(request, [first]);
      if (mixed) return mixed;
      const english = `I can compare ${topicLabel(first)} only after you name a second topic, such as Turing, ELIZA, robots, computers, or the internet.`;
      return reply(
        locale,
        locale === "en"
          ? english
          : line(
              locale,
              english,
              `Je peux comparer ${topicName(locale, first)} seulement après que vous nommez un second sujet, comme Turing, ELIZA, les robots, les ordinateurs ou l’internet.`,
              `أستطيع مقارنة ${topicName(locale, first)} فقط بعد أن تسمي موضوعًا ثانيًا، مثل Turing أو ELIZA أو الروبوتات أو الحواسيب أو الإنترنت.`,
              `نقدر نقارن ${topicName(locale, first)} غير من بعد ما تسمي موضوع ثاني، كيما Turing ولا ELIZA ولا الروبو ولا الحواسيب ولا الإنترنت.`,
            ),
        "partial",
        line(locale, "Comparison", "Comparaison", "مقارنة", "مقارنة"),
        topicName(locale, first),
        chips(locale, ["Compare Turing and ELIZA"], ["Comparer Turing et ELIZA"], ["قارن Turing وELIZA"], ["قارن Turing وELIZA"]),
      );
    }
    const museumComparison = museumReply(request.message, locale, 2);
    if (museumComparison) return museumComparison;
    return reply(
      locale,
      line(
        locale,
        "I can compare two of these topics: artificial intelligence, Turing, ELIZA, robots, computers, and the internet. Name both.",
        "Je peux comparer deux de ces sujets : l’intelligence artificielle, Turing, ELIZA, les robots, les ordinateurs et l’internet. Nommez les deux.",
        "أستطيع مقارنة اثنين من هذه المواضيع: الذكاء الاصطناعي وTuring وELIZA والروبوتات والحواسيب والإنترنت. سمِّ الاثنين.",
        "نقدر نقارن اثنين من هاذ المواضيع: الذكاء الاصطناعي وTuring وELIZA والروبو والحواسيب والإنترنت. سمي الاثنين.",
      ),
      "partial",
      line(locale, "Comparison", "Comparaison", "مقارنة", "مقارنة"),
      noneNamed,
      chips(locale, ["Compare Turing and ELIZA"], ["Comparer Turing et ELIZA"], ["قارن Turing وELIZA"], ["قارن Turing وELIZA"]),
    );
  }

  if (selectedIntent) {
    const topic = topics[0];
    const intentBody =
      locale === "en" ? intentLabels[selectedIntent] : contentName(locale, selectedIntent);
    if (!topic) {
      const rememberedTopic = isCarryForward(request.message)
        ? findLastUserTopic(request.recentMessages, matchTopic)
        : undefined;
      if (rememberedTopic && !namesDistinctEntry(request.message)) {
        return reply(
          locale,
          answerOf(locale, rememberedTopic, selectedIntent),
          "partial",
          intentBody,
          topicName(locale, rememberedTopic),
          topicFollowUps(rememberedTopic, locale),
        );
      }
      const continued = continueRecord(request, locale, asksForExample(request.message) ? "example" : selectedIntent === "importance" ? "importance" : "more");
      if (continued) return continued;
      const museum = museumReply(request.message, locale, 2);
      if (museum) return museum;
      const english = `I classified the intent as ${intentLabels[selectedIntent].toLowerCase()}, but the message does not name a topic I have a template for. Try Turing, ELIZA, or artificial intelligence.`;
      return reply(
        locale,
        locale === "en"
          ? english
          : line(
              locale,
              english,
              `J’ai classé l’intention comme ${contentName(locale, selectedIntent)}, mais le message ne nomme pas de sujet pour lequel j’ai un modèle. Essayez Turing, ELIZA ou l’intelligence artificielle.`,
              `صنفت القصد على أنه ${contentName(locale, selectedIntent)}، لكن الرسالة لا تسمي موضوعًا لدي قالب له. جرب Turing أو ELIZA أو الذكاء الاصطناعي.`,
              `صنفت القصد ${contentName(locale, selectedIntent)}، لكن الكلام ما سمى حتى موضوع عندي قالب ليه. جرب Turing ولا ELIZA ولا الذكاء الاصطناعي.`,
            ),
        "not_found",
        intentBody,
        noneNamed,
        chips(locale, ["What is ELIZA?"], ["Qu’est-ce qu’ELIZA ?"], ["ما هو ELIZA؟"], ["شن هو ELIZA؟"]),
      );
    }
    return reply(
      locale,
      answerOf(locale, topic, selectedIntent),
      "partial",
      intentBody,
      topicName(locale, topic),
      topicFollowUps(topic, locale),
    );
  }

  if (scores.followUp > 0) {
    const topic = topics[0] ?? findLastUserTopic(request.recentMessages, matchTopic);
    if (!topic) {
      const continued = continueRecord(request, locale, "more");
      if (continued) return continued;
      return reply(
        locale,
        line(
          locale,
          "I need a previous topic before I can continue. Name one, such as Turing, ELIZA, or artificial intelligence.",
          "J’ai besoin d’un sujet précédent avant de continuer. Nommez-en un, comme Turing, ELIZA ou l’intelligence artificielle.",
          "أحتاج موضوعًا سابقًا قبل أن أتابع. سمِّ واحدًا، مثل Turing أو ELIZA أو الذكاء الاصطناعي.",
          "نحتاج الموضوع اللي فات قبل ما نكملو. سمي واحد، كيما Turing ولا ELIZA ولا الذكاء الاصطناعي.",
        ),
        "partial",
        line(locale, "Follow-up", "Suite", "متابعة", "تكملة"),
        noneNamed,
        chips(locale, ["What is ELIZA?"], ["Qu’est-ce qu’ELIZA ?"], ["ما هو ELIZA؟"], ["شن هو ELIZA؟"]),
      );
    }
    const fromContext = topics.length === 0;
    const englishLead = fromContext
      ? answers[topic].more
      : `You asked to continue, and this message names ${topicLabel(topic)}. ${answers[topic].more}`;
    const lead =
      locale === "en"
        ? englishLead
        : fromContext
          ? answerOf(locale, topic, "more")
          : line(
              locale,
              englishLead,
              `Vous avez demandé de continuer, et ce message nomme ${topicName(locale, topic)}. ${answerOf(locale, topic, "more")}`,
              `طلبت المتابعة، وهذه الرسالة تسمي ${topicName(locale, topic)}. ${answerOf(locale, topic, "more")}`,
              `طلبت التكملة، وهاذ الكلام يسمي ${topicName(locale, topic)}. ${answerOf(locale, topic, "more")}`,
            );
    return reply(
      locale,
      lead,
      "partial",
      line(locale, "Follow-up", "Suite", "متابعة", "تكملة"),
      topicName(locale, topic),
      topicFollowUps(topic, locale),
    );
  }

  const loneTopic = topics[0];
  if (loneTopic) {
    const english = `The message names ${topicLabel(loneTopic)} without a question type, so I assumed a definition. ${answers[loneTopic].definition}`;
    return reply(
      locale,
      locale === "en"
        ? english
        : line(
            locale,
            english,
            `Le message nomme ${topicName(locale, loneTopic)} sans type de question, donc j’ai supposé une définition. ${answerOf(locale, loneTopic, "definition")}`,
            `تسمي الرسالة ${topicName(locale, loneTopic)} من غير نوع سؤال، لذلك افترضت تعريفًا. ${answerOf(locale, loneTopic, "definition")}`,
            `الكلام يسمي ${topicName(locale, loneTopic)} بلا نوع سؤال، لهاذا حسبتو تعريف. ${answerOf(locale, loneTopic, "definition")}`,
          ),
      "partial",
      line(locale, "Definition", "Définition", "تعريف", "تعريف"),
      topicName(locale, loneTopic),
      topicFollowUps(loneTopic, locale),
    );
  }

  const rememberedTopic = isCarryForward(request.message)
    ? findLastUserTopic(request.recentMessages, matchTopic)
    : undefined;
  if (rememberedTopic && !namesDistinctEntry(request.message)) {
    const kind = asksForExample(request.message) ? "explanation" : "more";
    return reply(
      locale,
      answerOf(locale, rememberedTopic, kind),
      "partial",
      line(
        locale,
        kind === "explanation" ? "Explanation" : "Follow-up",
        kind === "explanation" ? "Explication" : "Suite",
        kind === "explanation" ? "شرح" : "متابعة",
        kind === "explanation" ? "تفسير" : "تكملة",
      ),
      topicName(locale, rememberedTopic),
      topicFollowUps(rememberedTopic, locale),
    );
  }

  const continued = continueRecord(request, locale, asksForExample(request.message) ? "example" : "more");
  if (continued) return continued;

  const museum = museumReply(request.message, locale, 2);
  if (museum) return museum;

  return {
    text: line(
      locale,
      "I do not have a prepared template for that. I can take a definition, explanation, history, comparison, or importance question about artificial intelligence, Turing, ELIZA, robots, computers, or the internet.",
      "Je n’ai pas de modèle préparé pour cela. Je peux prendre une question de définition, d’explication, d’histoire, de comparaison ou d’importance sur l’intelligence artificielle, Turing, ELIZA, les robots, les ordinateurs ou l’internet.",
      "ليس لدي قالب معد لذلك. أستطيع تلقي سؤال تعريف أو شرح أو تاريخ أو مقارنة أو أهمية عن الذكاء الاصطناعي أو Turing أو ELIZA أو الروبوتات أو الحواسيب أو الإنترنت.",
      "ما عنديش قالب جاهز لهاذ الشي. نقدر ناخذ سؤال تعريف ولا تفسير ولا تاريخ ولا مقارنة ولا أهمية على الذكاء الاصطناعي ولا Turing ولا ELIZA ولا الروبو ولا الحواسيب ولا الإنترنت.",
    ),
    generation: 2,
    knowledgeEntryIds: [],
    followUps: chips(
      locale,
      ["What is artificial intelligence?", "help"],
      ["Qu’est-ce que l’intelligence artificielle ?", "aide"],
      ["ما هو الذكاء الاصطناعي؟", "مساعدة"],
      ["شن هو الذكاء الاصطناعي؟", "عاونّي"],
    ),
    sections: sections(
      locale,
      line(locale, "None", "Aucune", "لا شيء", "حتى شيء"),
      noneNamed,
    ),
    coverage: "not_found",
  };
}

export const generation2: ResponseEngine = {
  generation: 2,
  respond(request) {
    const normalized = normalizeMessage(request.message);
    return applyLocale(respondToNormalized(normalized, request), request.locale);
  },
};
