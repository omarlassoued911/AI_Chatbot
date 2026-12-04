import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { GenerationId, Locale } from "../engines/types.ts";
import { localeDirection } from "../i18n/locales.ts";
import { t, tf } from "../i18n/ui.ts";
import { quizFor, quizSpecs } from "./content.ts";
import {
  continueQuiz,
  isCorrect,
  retryQuiz,
  scoreQuiz,
  selectAnswer,
  startQuiz,
  type QuizChoice,
} from "./flow.ts";
import {
  QUIZ_STORAGE_KEY,
  latestAttempt,
  parseQuizAttempts,
  readStoredAttempts,
  writeStoredAttempts,
  type QuizStorage,
} from "./store.ts";
import { appendAttempt } from "./validate.ts";

const locales: Locale[] = ["en", "fr", "ar", "mey"];
const generations: GenerationId[] = [1, 2, 3, 4, 5];
const root = resolve(import.meta.dirname, "../..");

const quizChrome = [
  "quiz",
  "skipQuiz",
  "quizBack",
  "quizLocked",
  "quizQuestion",
  "quizChoose",
  "quizCorrect",
  "quizIncorrect",
  "quizNext",
  "quizSeeResults",
  "quizScore",
  "quizCorrectAnswers",
  "quizYourAnswer",
  "quizRightAnswer",
  "quizSummaryHeading",
  "quizRetry",
  "quizLastScore",
  "quizSaved",
  "quizDoesNotUnlock",
] as const;

function choices(generation: GenerationId, pick: "correct" | "wrong" | "mixed"): QuizChoice[] {
  return quizFor(generation, "en").questions.map((question, index) => {
    const wrong = question.options.find((option) => option.id !== question.correctId);
    const optionId =
      pick === "correct" || (pick === "mixed" && index === 0) ? question.correctId : (wrong?.id ?? question.correctId);
    return { questionId: question.id, optionId };
  });
}

function memoryStorage(seed = new Map<string, string>()): QuizStorage & { raw: Map<string, string> } {
  return {
    raw: seed,
    getItem(key) {
      return seed.get(key) ?? null;
    },
    setItem(key, value) {
      seed.set(key, value);
    },
  };
}

describe("generation quizzes", () => {
  it("has one three-question quiz for each generation", () => {
    expect(quizSpecs().map((quiz) => quiz.generation)).toEqual(generations);
    for (const generation of generations) {
      const quiz = quizFor(generation, "en");
      expect(quiz.questions).toHaveLength(3);
      for (const question of quiz.questions) {
        expect(question.options).toHaveLength(4);
        expect(new Set(question.options.map((option) => option.id)).size).toBe(4);
        expect(question.options.filter((option) => option.id === question.correctId)).toHaveLength(1);
      }
    }
  });

  it("scores a finished attempt and ignores a second or unknown choice", () => {
    for (const generation of generations) {
      expect(scoreQuiz(generation, choices(generation, "correct"))).toBe(3);
      expect(scoreQuiz(generation, choices(generation, "wrong"))).toBe(0);
      expect(scoreQuiz(generation, choices(generation, "mixed"))).toBe(1);
    }

    let session = startQuiz(1);
    const first = quizFor(1, "en").questions[0];
    if (!first) throw new Error("missing question");
    const wrong = first.options.find((option) => option.id !== first.correctId);
    if (!wrong) throw new Error("missing option");
    session = selectAnswer(session, wrong.id);
    expect(isCorrect(first.id, wrong.id, 1)).toBe(false);
    expect(isCorrect(first.id, first.correctId, 1)).toBe(true);
    expect(first.explanation.length).toBeGreaterThan(20);
    const stuck = selectAnswer(session, first.correctId);
    expect(stuck.choices).toEqual([{ questionId: first.id, optionId: wrong.id }]);
    expect(selectAnswer(startQuiz(1), "not-an-option").choices).toEqual([]);
  });

  it("requires an answer before the next question and retry starts over", () => {
    let session = startQuiz(3);
    expect(continueQuiz(session)).toBe(session);
    const questions = quizFor(3, "en").questions;
    session = selectAnswer(session, questions[0]?.correctId ?? "");
    session = continueQuiz(session);
    expect(session.index).toBe(1);
    expect(session.finished).toBe(false);
    session = selectAnswer(session, questions[1]?.correctId ?? "");
    session = continueQuiz(session);
    session = selectAnswer(session, questions[2]?.correctId ?? "");
    session = continueQuiz(session);
    expect(session.finished).toBe(true);
    expect(session.index).toBe(2);
    expect(scoreQuiz(3, session.choices)).toBe(3);
    const again = retryQuiz(session);
    expect(again).toEqual(startQuiz(3));
    expect(continueQuiz(again)).toBe(again);
  });

  it("localizes every question, answer, explanation, and result string", () => {
    for (const generation of generations) {
      const arabic = quizFor(generation, "ar");
      const hassaniya = quizFor(generation, "mey");
      expect(hassaniya.summary).not.toBe(arabic.summary);
      expect(hassaniya.summary.length).toBeGreaterThan(20);
      for (const [index, question] of hassaniya.questions.entries()) {
        const arabicQuestion = arabic.questions[index];
        expect(question.prompt).not.toBe(arabicQuestion?.prompt);
        expect(question.explanation).not.toBe(arabicQuestion?.explanation);
        expect(question.explanation.length).toBeGreaterThan(20);
        for (const [optionIndex, option] of question.options.entries()) {
          expect(option.text.length).toBeGreaterThan(0);
          expect(option.text).not.toBe(arabicQuestion?.options[optionIndex]?.text);
        }
      }
      for (const locale of locales) {
        const quiz = quizFor(generation, locale);
        expect(quiz.summary.trim()).not.toBe("");
        for (const question of quiz.questions) {
          expect(question.prompt.trim()).not.toBe("");
          expect(question.explanation.trim()).not.toBe("");
          for (const option of question.options) expect(option.text.trim()).not.toBe("");
        }
      }
    }

    for (const key of quizChrome) {
      for (const locale of locales) expect(t(locale, key).trim()).not.toBe("");
      expect(t("mey", key)).not.toBe(t("ar", key));
    }
    expect(tf("fr", "quizScore", { score: 2 })).toContain("2");
    expect(tf("mey", "quizQuestion", { n: 2 })).toContain("2");
    expect(localeDirection("ar")).toBe("rtl");
    expect(localeDirection("mey")).toBe("rtl");
    expect(localeDirection("en")).toBe("ltr");
    const panel = readFileSync(resolve(root, "src/features/quiz/QuizPanel.tsx"), "utf8");
    expect(panel).toContain('dir="auto"');
    expect(panel).toContain('role="status"');
    expect(panel).toContain("focus-visible:outline-electric");
  });

  it("keeps the last score after a reload and drops a tampered score", () => {
    const storage = memoryStorage();
    const stored = appendAttempt([], {
      generation: 2,
      score: 3,
      choices: choices(2, "wrong"),
      completedAt: "2026-12-04T00:00:00.000Z",
    });
    expect(stored[0]?.score).toBe(0);
    writeStoredAttempts(storage, stored);
    const reloaded = readStoredAttempts(memoryStorage(storage.raw));
    expect(reloaded).toEqual(stored);
    expect(latestAttempt(reloaded, 2)?.score).toBe(0);
    expect(storage.raw.get(QUIZ_STORAGE_KEY)).toContain('"score":0');
    expect(parseQuizAttempts("not json")).toEqual([]);
    expect(parseQuizAttempts(JSON.stringify([{ generation: 9, score: 3, choices: [], completedAt: "x" }]))).toEqual([]);
  });

  it("loads the quiz catalog only with the quiz panel", () => {
    const app = readFileSync(resolve(root, "src/app/App.tsx"), "utf8");
    const store = readFileSync(resolve(root, "src/quizzes/store.ts"), "utf8");
    const hook = readFileSync(resolve(root, "src/features/quiz/useQuizAttempts.ts"), "utf8");
    expect(app).toContain("lazy(");
    expect(app).not.toContain("quizzes/content");
    expect(store).not.toContain("content.ts");
    expect(hook).not.toContain("validate.ts");
    expect(hook).not.toContain("content.ts");
  });

  it("does not unlock a generation", () => {
    const museum = { unlockedGeneration: 1, completedGames: [] as string[] };
    const saved = appendAttempt([], {
      generation: 1,
      score: 3,
      choices: choices(1, "correct"),
      completedAt: "2026-12-04T00:00:00.000Z",
    });
    expect(museum.unlockedGeneration).toBe(1);
    expect(museum.completedGames).toEqual([]);
    expect(JSON.stringify(saved)).not.toContain("unlockedGeneration");
    expect(JSON.stringify(saved)).not.toContain("completedGames");

    for (const relative of [
      "src/quizzes/content.ts",
      "src/quizzes/flow.ts",
      "src/quizzes/store.ts",
      "src/quizzes/validate.ts",
      "src/features/quiz/QuizPanel.tsx",
      "src/features/quiz/useQuizAttempts.ts",
    ]) {
      const source = readFileSync(resolve(root, relative), "utf8");
      expect(source).not.toContain("useMuseumProgress");
      expect(source).not.toContain("postMessage");
      expect(source).not.toContain("unlockedGeneration");
    }
  });
});
