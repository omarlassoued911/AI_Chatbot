import type { TopicId } from "../engines/topics.ts";

type Bodies = Record<TopicId, string>;

export const generation1Bodies: Record<"fr" | "ar" | "mey", Bodies> = {
  fr: {
    "artificial-intelligence":
      "L’intelligence artificielle est un nom pour des machines qui font des tâches demandant souvent un jugement humain. Ceci est une règle préparée.",
    turing:
      "Turing est enregistré comme une personne qui a demandé si les réponses d’une machine peuvent imiter les réponses d’une personne. Cette règle ne contient pas l’article.",
    eliza:
      "ELIZA est enregistré comme un programme qui répondait en faisant correspondre des motifs. Il ne comprenait pas la phrase.",
    robot:
      "Robot est enregistré comme une machine qui perçoit et agit. Cette règle ne nomme pas d’inventeur.",
    computer:
      "Ordinateur est enregistré comme une machine qui suit des instructions stockées. Cette règle ne nomme pas d’inventeur.",
    internet:
      "Internet est enregistré comme des réseaux reliés. Cette règle ne nomme pas d’inventeur.",
  },
  ar: {
    "artificial-intelligence":
      "الذكاء الاصطناعي اسم لآلات تؤدي مهام تحتاج غالبًا إلى حكم بشري. هذه قاعدة معدة.",
    turing:
      "Turing مسجل شخصًا سأل هل تستطيع ردود الآلة أن تقلد ردود الشخص. هذه القاعدة لا تحتوي المقالة.",
    eliza: "ELIZA مسجل برنامجًا كان يرد بمطابقة الأنماط. لم يكن يفهم الجملة.",
    robot: "الروبوت مسجل آلة تحس وتتصرف. هذه القاعدة لا تسمي مخترعًا.",
    computer: "الحاسوب مسجل آلة تتبع تعليمات مخزنة. هذه القاعدة لا تسمي مخترعًا.",
    internet: "الإنترنت مسجل شبكات متصلة. هذه القاعدة لا تسمي مخترعًا.",
  },
  mey: {
    "artificial-intelligence":
      "الذكاء الاصطناعي اسم لآلات تدير خدمات غالبًا تحتاج حكم الواحد. هاذي قاعدة جاهزة.",
    turing:
      "Turing متسجل واحد سأل واش ردود الآلة تقدر تقلد ردود الواحد. هاذ القاعدة ما فيهاش المقالة.",
    eliza: "ELIZA متسجل برنامج كان يرد بمطابقة الأنماط. ما كانش يفهم الجملة.",
    robot: "الروبو متسجل آلة تشوف وتتحرك. هاذ القاعدة ما تسمي حتى مخترع.",
    computer: "الحاسوب متسجل آلة تتبع تعليمات متخزنة. هاذ القاعدة ما تسمي حتى مخترع.",
    internet: "الإنترنت متسجل شبكات مربوطة. هاذ القاعدة ما تسمي حتى مخترع.",
  },
};

export const generation1TopicNames: Record<"fr" | "ar" | "mey", Record<TopicId, string>> = {
  fr: {
    "artificial-intelligence": "l’intelligence artificielle",
    turing: "Turing",
    eliza: "ELIZA",
    robot: "les robots",
    computer: "les ordinateurs",
    internet: "l’internet",
  },
  ar: {
    "artificial-intelligence": "الذكاء الاصطناعي",
    turing: "Turing",
    eliza: "ELIZA",
    robot: "الروبوتات",
    computer: "الحواسيب",
    internet: "الإنترنت",
  },
  mey: {
    "artificial-intelligence": "الذكاء الاصطناعي",
    turing: "Turing",
    eliza: "ELIZA",
    robot: "الروبو",
    computer: "الحواسيب",
    internet: "الإنترنت",
  },
};
