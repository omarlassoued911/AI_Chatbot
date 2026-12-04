import type { GenerationId } from "../engines/types.ts";
import { quizSpec } from "./content.ts";
import type { QuizChoice } from "./types.ts";

export type { QuizChoice };

export interface QuizSession {
  generation: GenerationId;
  index: number;
  choices: readonly QuizChoice[];
  finished: boolean;
}

export function startQuiz(generation: GenerationId): QuizSession {
  return { generation, index: 0, choices: [], finished: false };
}

export function retryQuiz(session: QuizSession): QuizSession {
  return startQuiz(session.generation);
}

export function choiceFor(session: QuizSession, questionId: string): string | null {
  return session.choices.find((choice) => choice.questionId === questionId)?.optionId ?? null;
}

export function selectAnswer(session: QuizSession, optionId: string): QuizSession {
  if (session.finished) return session;
  const question = quizSpec(session.generation).questions[session.index];
  if (!question) return session;
  if (session.choices.some((choice) => choice.questionId === question.id)) return session;
  if (!question.options.some((option) => option.id === optionId)) return session;
  return {
    ...session,
    choices: [...session.choices, { questionId: question.id, optionId }],
  };
}

export function continueQuiz(session: QuizSession): QuizSession {
  if (session.finished) return session;
  const question = quizSpec(session.generation).questions[session.index];
  if (!question) return session;
  if (!session.choices.some((choice) => choice.questionId === question.id)) return session;
  if (session.index >= quizSpec(session.generation).questions.length - 1) {
    return { ...session, finished: true };
  }
  return { ...session, index: session.index + 1 };
}

export function isCorrect(questionId: string, optionId: string, generation: GenerationId): boolean {
  const question = quizSpec(generation).questions.find((item) => item.id === questionId);
  return question?.correctId === optionId;
}

export function scoreQuiz(generation: GenerationId, choices: readonly QuizChoice[]): number {
  return quizSpec(generation).questions.filter((question) => {
    const choice = choices.find((item) => item.questionId === question.id);
    return choice?.optionId === question.correctId;
  }).length;
}
