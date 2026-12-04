import { useEffect, useRef, useState } from "react";
import { respondWithAttribution } from "../../engines/attribution.ts";
import { getEngine } from "../../engines/registry.ts";
import type { GenerationId, Locale } from "../../engines/types.ts";
import { tf } from "../../i18n/ui.ts";
import { retrieveSemantic, shouldRetrieveSemantically } from "../../ml/retrieve.ts";
import { loadConversation, saveConversation } from "../../storage/conversationDb.ts";
import { limitDraft, validateOutgoingMessage } from "./messageRules.ts";
import type { ChatMessage } from "./types.ts";

export function appendExchange(
  messages: readonly ChatMessage[],
  user: ChatMessage,
  assistant: ChatMessage,
): ChatMessage[] {
  return [...messages, user, assistant];
}

export function useConversation(generation: GenerationId, locale: Locale) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraftState] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [storageAvailable, setStorageAvailable] = useState(false);
  const sendingRef = useRef(false);
  const dirtyRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void loadConversation().then((stored) => {
      if (cancelled) return;
      if (stored && stored.length > 0 && !dirtyRef.current) setMessages(stored);
      setStorageAvailable(stored !== null);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!storageAvailable) return;
    void saveConversation(messages);
  }, [messages, storageAvailable]);

  function setDraft(value: string) {
    setDraftState(limitDraft(value));
    setFormError(null);
  }

  async function send(text?: string) {
    if (sendingRef.current) return;
    const validation = validateOutgoingMessage(text ?? draft, locale);
    if (!validation.ok) {
      setFormError(validation.error);
      return;
    }

    dirtyRef.current = true;
    sendingRef.current = true;
    setSending(true);
    setFormError(null);
    setConfirmingClear(false);

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      text: validation.text,
      locale,
      createdAt: new Date().toISOString(),
    };
    const history = messages;
    setMessages((current) => [...current, userMessage]);
    if (text === undefined) setDraftState("");

    await Promise.resolve();

    try {
      const recentMessages = history.slice(-6).map((message) => ({
        role: message.role,
        text: message.text,
        knowledgeEntryIds: message.knowledgeEntryIds,
      }));
      const semanticHits = shouldRetrieveSemantically(generation, validation.text, recentMessages)
        ? await retrieveSemantic(validation.text)
        : undefined;
      const response = respondWithAttribution(getEngine(generation), {
        message: validation.text,
        locale,
        recentMessages,
        semanticHits: semanticHits && semanticHits.length > 0 ? semanticHits : undefined,
      });
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: response.text,
        locale,
        createdAt: new Date().toISOString(),
        generation: response.generation,
        coverage: response.coverage,
        knowledgeEntryIds: response.knowledgeEntryIds,
        followUps: response.followUps,
        sections: response.sections,
        ...(response.retrieval ? { retrieval: response.retrieval } : {}),
      };
      setMessages((current) => [...current, assistantMessage]);
      setAnnouncement(tf(locale, "replied", { generation: response.generation, text: response.text }));
    } catch {
      setFormError(tf(locale, "engineError", {}));
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  function requestClear() {
    if (messages.length === 0 || sendingRef.current) return;
    setConfirmingClear(true);
  }

  function confirmClear() {
    dirtyRef.current = true;
    setMessages([]);
    setConfirmingClear(false);
    setFormError(null);
    setAnnouncement(tf(locale, "cleared", {}));
  }

  function cancelClear() {
    setConfirmingClear(false);
  }

  return {
    messages,
    draft,
    sending,
    error: formError,
    announcement,
    confirmingClear,
    setDraft,
    send,
    requestClear,
    confirmClear,
    cancelClear,
    storageAvailable,
  };
}
