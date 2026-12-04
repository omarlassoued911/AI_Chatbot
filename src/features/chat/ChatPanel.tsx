import { useEffect, useRef } from "react";
import { generations } from "../../app/generations.ts";
import type { Coverage, EngineSection, GenerationId, Locale } from "../../engines/types.ts";
import { presentHassaniya } from "../../i18n/hassaniyaText.ts";
import { HASSANIYA_GAP } from "../../i18n/line.ts";
import { localeLanguage } from "../../i18n/locales.ts";
import { t, tf } from "../../i18n/ui.ts";
import { sourceDetail, sourceHeading } from "../../knowledge/epistemic.ts";
import { getKnowledgeEntry } from "../../knowledge/search.ts";
import type { KnowledgeCategory, KnowledgeSource } from "../../knowledge/schema.ts";
import { entryDisplayTitle } from "../../knowledge/view.ts";
import { revisitQuestion } from "./continuity.ts";
import { MAX_MESSAGE_LENGTH } from "./messageRules.ts";
import type { useConversation } from "./useConversation.ts";

type Conversation = ReturnType<typeof useConversation>;

function coverageLabel(locale: Locale, coverage: Coverage): string {
  if (coverage === "grounded") return t(locale, "coverageGrounded");
  if (coverage === "partial") return t(locale, "coveragePartial");
  return t(locale, "coverageNotFound");
}

function categoryLabel(locale: Locale, category: KnowledgeCategory): string {
  if (category === "computing") return t(locale, "categoryComputing");
  if (category === "ai") return t(locale, "categoryAi");
  if (category === "medicine") return t(locale, "categoryMedicine");
  if (category === "communication") return t(locale, "categoryCommunication");
  if (category === "biology") return t(locale, "categoryBiology");
  return t(locale, "categoryRobotics");
}

interface ChatPanelProps {
  generation: GenerationId;
  era: string;
  method: string;
  locale: Locale;
  conversation: Conversation;
  evolving?: boolean;
  expanded: boolean;
  onToggleExpanded: () => void;
}

export function ChatPanel({
  generation,
  era,
  method,
  locale,
  conversation,
  evolving = false,
  expanded,
  onToggleExpanded,
}: ChatPanelProps) {
  const {
    messages,
    draft,
    sending,
    error,
    announcement,
    confirmingClear,
    setDraft,
    send,
    requestClear,
    confirmClear,
    cancelClear,
    storageAvailable,
  } = conversation;
  const listRef = useRef<HTMLOListElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const overLimit = draft.trim().length > MAX_MESSAGE_LENGTH;
  const earlierQuestion = revisitQuestion(messages, generation);
  const workspace = generation === 4 || generation === 5;
  const visibleError =
    overLimit
      ? tf(locale, "overLimit", { max: MAX_MESSAGE_LENGTH })
      : error;

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    list.scrollTop = list.scrollHeight;
  }, [messages, sending]);

  useEffect(() => {
    if (!expanded) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sectionRef.current?.scrollIntoView({
      block: "start",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [expanded]);

  return (
    <section
      ref={sectionRef}
      id="conversation"
      aria-busy={sending}
      aria-labelledby="conversation-heading"
      data-generation={generation}
      data-evolving={evolving ? "true" : "false"}
      data-expanded={expanded ? "true" : "false"}
      className="flex min-h-[22rem] min-w-0 scroll-mt-4 flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm"
    >
      <div
        className={
          workspace
            ? "flex flex-col gap-3 border-b border-white/15 px-4 py-4 @min-[40rem]:flex-row @min-[40rem]:items-start @min-[40rem]:justify-between @min-[40rem]:px-5"
            : "flex flex-col gap-3 border-b border-navy/10 px-4 py-4 @min-[40rem]:flex-row @min-[40rem]:items-start @min-[40rem]:justify-between @min-[40rem]:px-5"
        }
      >
        <div>
          <h2 id="conversation-heading" className="text-lg font-semibold">
            {t(locale, "conversation")}
          </h2>
          <p className={workspace ? "mt-1 font-mono text-xs text-white/75" : "mt-1 font-mono text-xs text-slate"}>
            {tf(locale, "generationMeta", { generation, method, era })}
          </p>
        </div>
        {confirmingClear ? (
          <div className="max-w-xs rounded-xl border border-navy/15 bg-cloud p-3 text-navy">
            <p id="clear-prompt" className="text-sm leading-6">
              {t(locale, "clearPrompt")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="inline-flex min-h-11 items-center rounded-xl bg-navy px-3 text-sm font-semibold text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
                onClick={confirmClear}
              >
                {t(locale, "clearConversation")}
              </button>
              <button
                type="button"
                className="inline-flex min-h-11 items-center rounded-xl border border-navy/20 bg-white px-3 text-sm font-semibold outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
                onClick={cancelClear}
              >
                {t(locale, "keepMessages")}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls="conversation"
              className={
                workspace
                  ? "inline-flex min-h-11 items-center justify-center rounded-xl border border-white/30 px-3 text-sm font-semibold text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
                  : "inline-flex min-h-11 items-center justify-center rounded-xl border border-navy/20 px-3 text-sm font-semibold outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
              }
              onClick={onToggleExpanded}
            >
              {expanded ? t(locale, "collapseConversation") : t(locale, "expandConversation")}
            </button>
            {earlierQuestion ? (
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-gold px-3 text-sm font-semibold text-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:opacity-50"
                disabled={sending}
                onClick={() => {
                  void send(earlierQuestion);
                }}
              >
                {t(locale, "revisit")}
              </button>
            ) : null}
            <button
              type="button"
              className={
                workspace
                  ? "inline-flex min-h-11 items-center justify-center rounded-xl border border-white/30 px-3 text-sm font-semibold text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:opacity-50"
                  : "inline-flex min-h-11 items-center justify-center rounded-xl border border-navy/20 px-3 text-sm font-semibold outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:opacity-50"
              }
              disabled={messages.length === 0 || sending}
              onClick={requestClear}
            >
              {t(locale, "newConversation")}
            </button>
          </div>
        )}
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <ol
        ref={listRef}
        aria-label={t(locale, "messagesLabel")}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-5 @min-[40rem]:px-5"
      >
        {messages.length === 0 ? (
          <li className="max-w-xl rounded-2xl border border-navy/10 bg-cloud px-4 py-3 text-base leading-7 text-navy">
            {tf(locale, "emptyState", { generation, method })}
          </li>
        ) : null}
        {messages.map((message) => {
          const own = message.role === "user";
          const producedBy = generations.find((item) => item.id === message.generation);
          const sources = sourcesFor(message.knowledgeEntryIds);
          return (
            <li
              key={message.id}
              className={own ? "flex justify-end" : "flex justify-start"}
            >
              <article
                data-generation={message.generation}
                className={
                  own
                    ? `max-w-[40rem] min-w-0 rounded-2xl rounded-se-md bg-navy px-4 py-3 text-white${workspace ? " ring-1 ring-white/30" : ""}`
                    : "max-w-[40rem] min-w-0 rounded-2xl rounded-ss-md border border-navy/10 bg-cloud px-4 py-3 text-navy"
                }
              >
                <p
                  className={
                    own
                      ? "font-mono text-xs tracking-wide text-gold uppercase"
                      : "font-mono text-xs tracking-wide text-slate uppercase"
                  }
                >
                  {own
                    ? t(locale, "you")
                    : `${tf(locale, "generationName", { id: message.generation ?? generation })} · ${
                        producedBy ? t(locale, `method${producedBy.id}`) : t(locale, "reply")
                      }`}
                </p>
                <PresentedText
                  text={message.text}
                  locale={message.locale}
                  className="bidi-plain text-base leading-7 wrap-break-word whitespace-pre-wrap"
                />
                {message.sections && message.sections.length > 0 ? (
                  <MessageSections messageId={message.id} sections={message.sections} locale={message.locale} />
                ) : null}
                {message.generation === 4 ? (
                  <TopicCards ids={message.knowledgeEntryIds} locale={message.locale} />
                ) : null}
                {sources.length > 0 ? (
                  <ul className="mt-3 space-y-2 border-t border-navy/10 pt-3">
                    {sources.map((source) => (
                      <li key={source.url} className="text-sm leading-6 wrap-break-word">
                        <a
                          href={source.url}
                          className="font-medium text-navy underline decoration-gold underline-offset-4"
                        >
                          {sourceHeading(source, message.locale)}
                        </a>
                        <span className="text-slate"> — {sourceDetail(source)}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {message.coverage ? (
                  <p className="mt-3 text-xs leading-5 text-slate">
                    {coverageLabel(locale, message.coverage)}
                  </p>
                ) : null}
                {message.followUps && message.followUps.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2" aria-label={t(locale, "suggestedReplies")}>
                    {message.followUps.map((followUp) => (
                      <button
                        key={followUp}
                        type="button"
                        disabled={sending}
                        className="inline-flex min-h-11 items-center rounded-full border border-navy/15 bg-white px-3 text-start text-sm text-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:opacity-50"
                        onClick={() => {
                          void send(followUp);
                        }}
                      >
                        {followUp}
                      </button>
                    ))}
                  </div>
                ) : null}
              </article>
            </li>
          );
        })}
      </ol>

      <form
        className="border-t border-navy/10 px-4 py-4 @min-[40rem]:px-5"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <label htmlFor="message" className="text-sm font-medium">
          {t(locale, "messageLabel")}
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          dir="auto"
          lang={localeLanguage(locale)}
          value={draft}
          disabled={sending}
          aria-invalid={visibleError ? true : undefined}
          aria-describedby={visibleError ? "composer-error" : "composer-status"}
          className="mt-2 w-full resize-none rounded-xl border border-navy/15 bg-white px-3 py-3 text-base text-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:bg-cloud disabled:text-slate"
          placeholder={t(locale, "placeholder")}
          onChange={(event) => {
            setDraft(event.target.value);
          }}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              void send();
            }
          }}
        />
        <div className="mt-3 flex flex-col gap-3 @min-[26rem]:flex-row @min-[26rem]:items-center @min-[26rem]:justify-between">
          <p
            id={visibleError ? "composer-error" : "composer-status"}
            role={visibleError ? "alert" : undefined}
            className={workspace ? "text-sm leading-6 text-white/80" : "text-sm leading-6 text-slate"}
          >
            {visibleError ??
              (sending
                ? t(locale, "preparing")
                : tf(locale, "composerStatus", {
                    generation,
                    method,
                    storage: storageAvailable ? t(locale, "saved") : t(locale, "memoryOnly"),
                  }))}
          </p>
          <button
            type="submit"
            disabled={sending || overLimit}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-gold px-5 font-semibold text-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:opacity-50"
          >
            {sending ? t(locale, "sending") : t(locale, "send")}
          </button>
        </div>
      </form>
    </section>
  );
}

function MessageSections({
  messageId,
  sections,
  locale,
}: {
  messageId: string;
  sections: readonly EngineSection[];
  locale: Locale;
}) {
  const interactive = sections.some((section) => section.kind !== "fact");
  if (!interactive) {
    return (
      <dl className="mt-3 space-y-2 border-t border-navy/10 pt-3">
        {sections.map((section) => (
          <div key={`${messageId}-${section.heading}`}>
            <dt className="text-xs font-semibold tracking-wide text-slate uppercase">
              {section.heading}
            </dt>
            <dd className="mt-1">
              <PresentedText
                text={section.body}
                locale={locale}
                className="bidi-plain text-sm leading-6 wrap-break-word whitespace-pre-wrap"
              />
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <div className="mt-3 space-y-2 border-t border-navy/10 pt-3">
      {sections.map((section, index) => {
        if (section.kind === "plan") {
          const step = sections
            .slice(0, index + 1)
            .filter((item) => item.kind === "plan").length;
          return (
            <details
              key={`${messageId}-${section.heading}`}
              open={step === 1}
              className="rounded-xl border border-electric/50 bg-white p-3 text-navy"
            >
              <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
                {tf(locale, "step", { n: step, heading: section.heading })}
              </summary>
              <PresentedText
                text={section.body}
                locale={locale}
                className="bidi-plain text-sm leading-6 wrap-break-word whitespace-pre-wrap"
              />
            </details>
          );
        }
        if (section.kind === "scenario") {
          return (
            <section
              key={`${messageId}-${section.heading}`}
              className="rounded-xl border border-dashed border-gold bg-gold/15 p-3 text-navy"
            >
              <h3 className="text-xs font-semibold tracking-wide uppercase">
                {tf(locale, "speculative", { heading: section.heading })}
              </h3>
              <PresentedText
                text={section.body}
                locale={locale}
                className="bidi-plain text-sm leading-6 wrap-break-word whitespace-pre-wrap"
              />
            </section>
          );
        }
        if (section.kind === "uncertainty") {
          return (
            <section
              key={`${messageId}-${section.heading}`}
              className="rounded-xl border border-slate/40 bg-white p-3 text-navy"
            >
              <h3 className="text-xs font-semibold tracking-wide text-slate uppercase">
                {tf(locale, "uncertainLabel", { heading: section.heading })}
              </h3>
              <PresentedText
                text={section.body}
                locale={locale}
                className="bidi-plain text-sm leading-6 wrap-break-word whitespace-pre-wrap"
              />
            </section>
          );
        }
        return (
          <section
            key={`${messageId}-${section.heading}`}
            className="rounded-xl border-s-4 border-electric bg-white p-3 text-navy"
          >
            <h3 className="text-xs font-semibold tracking-wide uppercase">
              {tf(locale, "established", { heading: section.heading })}
            </h3>
            <PresentedText
              text={section.body}
              locale={locale}
              className="bidi-plain text-sm leading-6 wrap-break-word whitespace-pre-wrap"
            />
          </section>
        );
      })}
    </div>
  );
}

function TopicCards({ ids, locale }: { ids: readonly string[] | undefined; locale: Locale }) {
  const entries = (ids ?? []).flatMap((id) => {
    const entry = getKnowledgeEntry(id);
    return entry ? [entry] : [];
  });
  if (entries.length === 0) return null;
  const cards = entries.map((entry) => ({ entry, title: presentHassaniya(entryDisplayTitle(entry, locale)) }));
  const missing = cards.some((card) => card.title.notice);
  return (
    <div className="mt-3 border-t border-navy/10 pt-3">
      {missing ? (
        <p role="note" className="mb-2 rounded-xl border border-gold/70 bg-[#f8efc0] px-3 py-2 text-sm leading-6 text-navy">
          {HASSANIYA_GAP}
        </p>
      ) : null}
      <ul className="grid gap-2 @min-[40rem]:grid-cols-2">
        {cards.map((card) => (
          <li key={card.entry.id} className="rounded-xl border border-electric/40 bg-white px-3 py-2 text-navy">
            <p
              className="text-sm font-semibold"
              dir={card.title.fallback ? "ltr" : "auto"}
              lang={card.title.fallback ? "en" : localeLanguage(locale)}
            >
              {card.title.fallback || card.title.prose}
            </p>
            <p className="text-xs tracking-wide text-slate uppercase">
              {card.entry.yearLabel} · {categoryLabel(locale, card.entry.category)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PresentedText({ text, locale, className }: { text: string; locale: Locale; className: string }) {
  const presented = presentHassaniya(text);
  if (!presented.notice) {
    return (
      <p dir="auto" lang={localeLanguage(locale)} className={`mt-2 ${className}`}>
        {presented.prose}
      </p>
    );
  }
  return (
    <div className="mt-2 space-y-3">
      {presented.prose ? (
        <p dir="auto" lang={localeLanguage(locale)} className={className}>
          {presented.prose}
        </p>
      ) : null}
      <p role="note" className="rounded-xl border border-gold/70 bg-[#f8efc0] px-3 py-2 text-sm leading-6 text-navy">
        {presented.notice}
      </p>
      {presented.fallback ? (
        <p dir="ltr" lang="en" className={className}>
          {presented.fallback}
        </p>
      ) : null}
    </div>
  );
}

function sourcesFor(ids: readonly string[] | undefined): KnowledgeSource[] {
  if (!ids) return [];
  return ids.flatMap((id) => getKnowledgeEntry(id)?.sources ?? []);
}
