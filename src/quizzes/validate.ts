import type { GenerationId } from "../engines/types.ts";
import { quizSpec } from "./content.ts";
import { scoreQuiz, type QuizChoice } from "./flow.ts";
import type { StoredAttempt } from "./store.ts";

const generations = new Set<number>([1, 2, 3, 4, 5]);

export function normalizeAttempt(value: unknown): StoredAttempt | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<StoredAttempt>;
  if (typeof record.generation !== "number" || !generations.has(record.generation)) return null;
  if (!Array.isArray(record.choices) || typeof record.completedAt !== "string") return null;
  const generation = record.generation as GenerationId;
  const spec = quizSpec(generation);
  if (record.choices.length !== spec.questions.length) return null;
  const choices: QuizChoice[] = [];
  for (const question of spec.questions) {
    const raw = record.choices.find(
      (choice) =>
        !!choice &&
        typeof choice === "object" &&
        (choice as QuizChoice).questionId === question.id &&
        typeof (choice as QuizChoice).optionId === "string",
    ) as QuizChoice | undefined;
    if (!raw || !question.options.some((option) => option.id === raw.optionId)) return null;
    choices.push({ questionId: question.id, optionId: raw.optionId });
  }
  return {
    generation,
    score: scoreQuiz(generation, choices),
    choices,
    completedAt: record.completedAt,
  };
}

export function appendAttempt(attempts: readonly StoredAttempt[], attempt: StoredAttempt): StoredAttempt[] {
  const normalized = normalizeAttempt(attempt);
  if (!normalized) return [...attempts];
  return [...attempts, normalized];
}
