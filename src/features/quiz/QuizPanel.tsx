import { useState } from "react";
import type { GenerationId, Locale } from "../../engines/types.ts";
import { localeLanguage } from "../../i18n/locales.ts";
import { t, tf } from "../../i18n/ui.ts";
import { quizFor, type QuizQuestion } from "../../quizzes/content.ts";
import {
  choiceFor,
  continueQuiz,
  retryQuiz,
  scoreQuiz,
  selectAnswer,
  startQuiz,
  type QuizSession,
} from "../../quizzes/flow.ts";
import type { StoredAttempt } from "../../quizzes/store.ts";
import { appendAttempt } from "../../quizzes/validate.ts";

interface QuizPanelProps {
  generation: GenerationId;
  locale: Locale;
  latest: StoredAttempt | null;
  onSave: (attempt: StoredAttempt) => void;
  onClose: () => void;
}

export function QuizPanel({ generation, locale, latest, onSave, onClose }: QuizPanelProps) {
  const [session, setSession] = useState<QuizSession | null>(latest ? null : startQuiz(generation));
  const quiz = quizFor(generation, locale);
  const showingSaved = session === null && latest !== null;
  const finished = session?.finished === true || showingSaved;
  const choices = session?.choices ?? latest?.choices ?? [];
  const score = finished ? scoreQuiz(generation, choices) : null;
  const question = session && !session.finished ? quiz.questions[session.index] : undefined;
  const selected = question ? choiceFor(session ?? startQuiz(generation), question.id) : null;

  function choose(optionId: string) {
    if (!session || session.finished) return;
    setSession(selectAnswer(session, optionId));
  }

  function next() {
    if (!session) return;
    const upcoming = continueQuiz(session);
    if (upcoming.finished && !session.finished) {
      const [saved] = appendAttempt([], {
        generation,
        score: 0,
        choices: upcoming.choices,
        completedAt: new Date().toISOString(),
      });
      if (saved) onSave(saved);
    }
    setSession(upcoming);
  }

  return (
    <section
      id="quiz"
      aria-labelledby="quiz-heading"
      data-generation={generation}
      className="flex min-h-[22rem] min-w-0 flex-col rounded-2xl border border-navy/10 bg-white p-4 text-navy shadow-sm @min-[40rem]:p-5"
    >
      <div className="flex flex-col gap-3 @min-[40rem]:flex-row @min-[40rem]:items-start @min-[40rem]:justify-between">
        <div>
          <p className="font-mono text-xs tracking-wide text-slate uppercase">
            {tf(locale, "generationName", { id: generation })}
          </p>
          <h2 id="quiz-heading" className="mt-1 text-lg font-semibold">
            {t(locale, "quiz")}
          </h2>
        </div>
        <button
          type="button"
          className="quiz-back inline-flex min-h-11 items-center rounded-xl border border-navy/20 px-3 text-sm font-semibold outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
          onClick={onClose}
        >
          {t(locale, "quizBack")}
        </button>
      </div>

      {finished && score !== null ? (
        <Results
          locale={locale}
          generation={generation}
          score={score}
          choices={choices}
          onRetry={() => {
            setSession(retryQuiz(session ?? startQuiz(generation)));
          }}
        />
      ) : question ? (
        <QuestionStep
          locale={locale}
          question={question}
          index={session?.index ?? 0}
          selected={selected}
          onChoose={choose}
          onNext={next}
          last={session?.index === quiz.questions.length - 1}
        />
      ) : null}
    </section>
  );
}

function QuestionStep({
  locale,
  question,
  index,
  selected,
  onChoose,
  onNext,
  last,
}: {
  locale: Locale;
  question: QuizQuestion;
  index: number;
  selected: string | null;
  onChoose: (optionId: string) => void;
  onNext: () => void;
  last: boolean;
}) {
  const answered = selected !== null;
  const correct = selected === question.correctId;
  return (
    <div className="mt-4">
      <p className="font-mono text-xs text-slate">{tf(locale, "quizQuestion", { n: index + 1 })}</p>
      <p dir="auto" lang={localeLanguage(locale)} className="bidi-plain mt-2 text-base leading-7 font-medium">
        {question.prompt}
      </p>
      <fieldset className="mt-4 space-y-2" disabled={answered}>
        <legend className="sr-only">{t(locale, "quizChoose")}</legend>
        {question.options.map((option) => {
          const chosen = selected === option.id;
          const marked = answered && (chosen || option.id === question.correctId);
          return (
            <label
              key={option.id}
              className={
                marked && option.id === question.correctId
                  ? "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-electric bg-cloud px-3 py-3"
                  : marked
                    ? "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-navy/30 bg-white px-3 py-3"
                    : "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-navy/15 bg-white px-3 py-3"
              }
            >
              <input
                type="radio"
                name={question.id}
                value={option.id}
                checked={chosen}
                className="mt-1 size-4 shrink-0 accent-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
                onChange={() => {
                  onChoose(option.id);
                }}
              />
              <span dir="auto" lang={localeLanguage(locale)} className="bidi-plain text-start text-sm leading-6">
                {option.text}
              </span>
            </label>
          );
        })}
      </fieldset>
      {answered ? (
        <div className="mt-4" role="status">
          <p className="text-sm font-semibold">{correct ? t(locale, "quizCorrect") : t(locale, "quizIncorrect")}</p>
          <p dir="auto" lang={localeLanguage(locale)} className="bidi-plain mt-2 text-sm leading-6">
            {question.explanation}
          </p>
          <button
            type="button"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-gold px-4 text-sm font-semibold text-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
            onClick={onNext}
          >
            {last ? t(locale, "quizSeeResults") : t(locale, "quizNext")}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Results({
  locale,
  generation,
  score,
  choices,
  onRetry,
}: {
  locale: Locale;
  generation: GenerationId;
  score: number;
  choices: readonly { questionId: string; optionId: string }[];
  onRetry: () => void;
}) {
  const quiz = quizFor(generation, locale);
  return (
    <div className="mt-4">
      <p className="text-xl font-semibold" role="status">
        {tf(locale, "quizScore", { score })}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate">{t(locale, "quizSaved")}</p>
      <p className="mt-1 text-sm leading-6">{t(locale, "quizDoesNotUnlock")}</p>
      <h3 className="mt-5 text-sm font-semibold">{t(locale, "quizCorrectAnswers")}</h3>
      <ol className="mt-3 space-y-3">
        {quiz.questions.map((question, index) => {
          const chosen = choices.find((choice) => choice.questionId === question.id)?.optionId;
          const right = question.options.find((option) => option.id === question.correctId);
          const yours = question.options.find((option) => option.id === chosen);
          const correct = chosen === question.correctId;
          return (
            <li key={question.id} className="rounded-xl border border-navy/10 bg-cloud px-3 py-3">
              <p className="text-xs font-semibold text-slate">
                {tf(locale, "quizQuestion", { n: index + 1 })} · {correct ? t(locale, "quizCorrect") : t(locale, "quizIncorrect")}
              </p>
              <p dir="auto" lang={localeLanguage(locale)} className="bidi-plain mt-1 text-sm leading-6 font-medium">
                {question.prompt}
              </p>
              <p dir="auto" lang={localeLanguage(locale)} className="bidi-plain mt-2 text-sm leading-6">
                {t(locale, "quizYourAnswer")}: {yours?.text}
              </p>
              {correct ? null : (
                <p dir="auto" lang={localeLanguage(locale)} className="bidi-plain mt-1 text-sm leading-6">
                  {t(locale, "quizRightAnswer")}: {right?.text}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <h3 className="mt-5 text-sm font-semibold">{t(locale, "quizSummaryHeading")}</h3>
      <p dir="auto" lang={localeLanguage(locale)} className="bidi-plain mt-2 text-sm leading-6">
        {quiz.summary}
      </p>
      <button
        type="button"
        className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-gold px-4 text-sm font-semibold text-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
        onClick={onRetry}
      >
        {t(locale, "quizRetry")}
      </button>
    </div>
  );
}
