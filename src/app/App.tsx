import { lazy, Suspense, useState } from "react";
import { ChatPanel } from "../features/chat/ChatPanel.tsx";
import { useConversation } from "../features/chat/useConversation.ts";
import { useQuizAttempts } from "../features/quiz/useQuizAttempts.ts";
import { EvolutionNotice } from "../features/progress/EvolutionNotice.tsx";
import { LanguageSelect } from "../i18n/LanguageSelect.tsx";
import { useLocale } from "../i18n/useLocale.ts";
import { t, tf } from "../i18n/ui.ts";
import { ConnectionStatus } from "../pwa/ConnectionStatus.tsx";
import { useConnection } from "../pwa/useConnection.ts";
import { UpdateNotice } from "../pwa/UpdateNotice.tsx";
import { useAppUpdate } from "../pwa/useAppUpdate.ts";
import { useMuseumProgress } from "../integration/useMuseumProgress.ts";
import type { GenerationId } from "../engines/types.ts";
import { latestAttempt } from "../quizzes/store.ts";
import { generations, generationStatus } from "./generations.ts";

const QuizPanel = lazy(() =>
  import("../features/quiz/QuizPanel.tsx").then((module) => ({ default: module.QuizPanel })),
);

function statusKey(status: ReturnType<typeof generationStatus>) {
  if (status === "active") return "statusActive" as const;
  if (status === "available") return "statusAvailable" as const;
  return "statusLocked" as const;
}

export default function App() {
  const progress = useMuseumProgress();
  const { locale, setLocale } = useLocale();
  const connection = useConnection();
  const applyUpdate = useAppUpdate();
  const generation = progress.unlockedGeneration;
  const conversation = useConversation(generation, locale);
  const quizAttempts = useQuizAttempts();
  const [openQuiz, setOpenQuiz] = useState<GenerationId | null>(null);
  const [chatExpanded, setChatExpanded] = useState(false);
  const active = generations.find((item) => item.id === generation) ?? generations[0];
  const quizGeneration = openQuiz !== null && openQuiz <= generation ? openQuiz : null;
  const methodKey = active ? (`method${active.id}` as const) : "method1";
  const gridColumns =
    chatExpanded && !quizGeneration
      ? "grid-cols-1"
      : "@min-[64rem]:grid-cols-[minmax(0,1fr)_19rem]";

  return (
    <div
      data-chat-expanded={chatExpanded ? "true" : "false"}
      className="evolve-shell @container flex min-h-full flex-col bg-cloud text-navy"
    >
      <a
        href={quizGeneration ? "#quiz" : "#conversation"}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-20 focus:rounded-lg focus:bg-gold focus:px-3 focus:py-2 focus:font-medium focus:text-navy focus:outline-2 focus:outline-offset-2 focus:outline-electric"
      >
        {quizGeneration ? t(locale, "skipQuiz") : t(locale, "skip")}
      </a>

      <header className="bg-navy text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5 @min-[26rem]:flex-row @min-[26rem]:items-center @min-[26rem]:justify-between @min-[40rem]:px-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-panel font-mono text-lg font-semibold text-gold"
            >
              Ev
            </span>
            <div>
              <p className="font-mono text-xs tracking-[0.18em] text-gold uppercase">
                2006 — 2046
              </p>
              <h1 className="text-2xl leading-none font-semibold tracking-tight">
                EVOLVE
              </h1>
            </div>
          </div>
          <div className="flex max-w-xl flex-col items-start gap-3">
            <p className="hidden max-w-xs text-sm leading-6 text-white/80 @min-[40rem]:block">
              {t(locale, "tagline")}
            </p>
            <LanguageSelect locale={locale} onChange={setLocale} />
            {locale === "mey" ? (
              <p className="max-w-md text-sm leading-6 text-white/80">{t(locale, "hassaniyaScope")}</p>
            ) : null}
            <ConnectionStatus locale={locale} phase={connection} />
          </div>
        </div>
      </header>

      {applyUpdate ? (
        <UpdateNotice
          locale={locale}
          onUpdate={() => {
            void applyUpdate();
          }}
        />
      ) : null}

      {import.meta.env.DEV && !progress.messagingConfigured ? (
        <p className="border-b border-gold/70 bg-[#f8efc0] px-4 py-3 text-sm leading-6 text-navy" role="status">
          {t(locale, "devDiagnostic")}
        </p>
      ) : null}

      {progress.notice !== null ? (
        <EvolutionNotice generation={progress.notice} locale={locale} onDismiss={progress.dismissNotice} />
      ) : null}

      <main className={`mx-auto grid w-full max-w-6xl min-h-0 flex-1 items-start gap-4 px-4 py-4 @min-[40rem]:px-6 @min-[64rem]:py-6 ${gridColumns}`}>
        {quizGeneration ? (
          <Suspense
            fallback={
              <section id="quiz" aria-busy="true" className="min-h-[22rem] min-w-0 rounded-2xl border border-navy/10 bg-white p-5 text-navy">
                <p className="text-lg font-semibold">{t(locale, "quiz")}</p>
              </section>
            }
          >
            <QuizPanel
              key={quizGeneration}
              generation={quizGeneration}
              locale={locale}
              latest={latestAttempt(quizAttempts.attempts, quizGeneration)}
              onSave={quizAttempts.saveAttempt}
              onClose={() => {
                setOpenQuiz(null);
              }}
            />
          </Suspense>
        ) : active ? (
          <ChatPanel
            generation={active.id}
            era={active.era}
            method={t(locale, methodKey)}
            locale={locale}
            conversation={conversation}
            evolving={progress.notice !== null}
            expanded={chatExpanded}
            onToggleExpanded={() => {
              setChatExpanded((value) => !value);
            }}
          />
        ) : null}

        <aside
          aria-labelledby="generations-heading"
          className="min-w-0 rounded-2xl bg-navy p-5 text-white"
        >
          <h2 id="generations-heading" className="text-base font-semibold">
            {t(locale, "generationsHeading")}
          </h2>
          <p className="mt-2 text-sm leading-6 text-white/75">
            {tf(locale, "generationsIntro", { generation })}
          </p>
          <ol className="mt-4 space-y-2">
            {generations.map((item) => {
              const status = t(locale, statusKey(generationStatus(item.id, generation)));
              const current = item.id === generation;
              return (
                <li
                  key={item.id}
                  className={
                    current
                      ? "rounded-xl border border-gold/50 bg-panel px-3 py-3"
                      : "rounded-xl bg-white/5 px-3 py-3"
                  }
                  aria-current={current ? "step" : undefined}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-mono text-xs text-gold">
                      {tf(locale, "generationName", { id: item.id })}
                    </p>
                    <p className="text-xs text-white/70">{status}</p>
                  </div>
                  <p className="mt-1 text-sm font-medium">{t(locale, `method${item.id}`)}</p>
                  <p className="text-xs text-white/60">{item.era}</p>
                  {item.id <= generation ? (
                    <button
                      type="button"
                      className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-gold px-3 text-sm font-semibold text-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
                      onClick={() => {
                        setOpenQuiz(item.id);
                      }}
                    >
                      {t(locale, "quiz")}
                      {latestAttempt(quizAttempts.attempts, item.id)
                        ? ` · ${tf(locale, "quizLastScore", {
                            score: latestAttempt(quizAttempts.attempts, item.id)?.score ?? 0,
                          })}`
                        : ""}
                    </button>
                  ) : (
                    <p className="mt-3 text-xs leading-5 text-white/60">{t(locale, "quizLocked")}</p>
                  )}
                </li>
              );
            })}
          </ol>
        </aside>
      </main>
    </div>
  );
}
