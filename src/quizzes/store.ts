import type { GenerationId } from "../engines/types.ts";
import type { QuizChoice } from "./types.ts";

export const QUIZ_STORAGE_KEY = "evolve.quizAttempts";

export interface StoredAttempt {
  generation: GenerationId;
  score: number;
  choices: readonly QuizChoice[];
  completedAt: string;
}

export interface QuizStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const generations = new Set<number>([1, 2, 3, 4, 5]);

function storedAttempt(value: unknown): StoredAttempt | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<StoredAttempt>;
  if (typeof record.generation !== "number" || !generations.has(record.generation)) return null;
  if (typeof record.score !== "number" || !Number.isInteger(record.score) || record.score < 0 || record.score > 3) {
    return null;
  }
  if (!Array.isArray(record.choices) || record.choices.length !== 3 || typeof record.completedAt !== "string") {
    return null;
  }
  const choices: QuizChoice[] = [];
  for (const choice of record.choices) {
    if (!choice || typeof choice !== "object") return null;
    const item = choice as Partial<QuizChoice>;
    if (typeof item.questionId !== "string" || typeof item.optionId !== "string") return null;
    if (item.questionId.length === 0 || item.optionId.length === 0) return null;
    choices.push({ questionId: item.questionId, optionId: item.optionId });
  }
  return {
    generation: record.generation as GenerationId,
    score: record.score,
    choices,
    completedAt: record.completedAt,
  };
}

export function parseQuizAttempts(raw: string | null): StoredAttempt[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const attempt = storedAttempt(item);
      return attempt ? [attempt] : [];
    });
  } catch {
    return [];
  }
}

export function storeAttempt(attempts: readonly StoredAttempt[], attempt: StoredAttempt): StoredAttempt[] {
  const normalized = storedAttempt(attempt);
  if (!normalized) return [...attempts];
  return [...attempts, normalized];
}

export function latestAttempt(
  attempts: readonly StoredAttempt[],
  generation: GenerationId,
): StoredAttempt | null {
  for (let index = attempts.length - 1; index >= 0; index -= 1) {
    const attempt = attempts[index];
    if (attempt?.generation === generation) return attempt;
  }
  return null;
}

export function readStoredAttempts(storage: QuizStorage | null): StoredAttempt[] {
  if (!storage) return [];
  try {
    return parseQuizAttempts(storage.getItem(QUIZ_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function writeStoredAttempts(storage: QuizStorage | null, attempts: readonly StoredAttempt[]): void {
  if (!storage) return;
  try {
    storage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(attempts));
  } catch {
    // A blocked store keeps the score for this visit only.
  }
}

export function browserQuizStorage(): QuizStorage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}
