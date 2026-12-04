import type { GenerationId } from "../../engines/types.ts";
import type { EngineResponse } from "../../engines/types.ts";
import type { ChatMessage } from "./types.ts";

export function firstVisitorQuestion(messages: readonly ChatMessage[]): string | null {
  const message = messages.find((item) => item.role === "user" && item.text.trim());
  return message?.text ?? null;
}

export function revisitQuestion(
  messages: readonly ChatMessage[],
  activeGeneration: GenerationId,
): string | null {
  const question = firstVisitorQuestion(messages);
  if (!question) return null;
  const earlierReply = messages.find(
    (item) => item.role === "assistant" && item.generation !== undefined,
  );
  if (!earlierReply?.generation || earlierReply.generation === activeGeneration) {
    return null;
  }
  // Once the active generation has answered the first question again, the button has done its job.
  const alreadyRevisited = messages.some((item, index) => {
    const next = messages[index + 1];
    return item.role === "user" && item.text === question && next?.role === "assistant" && next.generation === activeGeneration;
  });
  return alreadyRevisited ? null : question;
}

export function appendRevisit(
  messages: readonly ChatMessage[],
  question: string,
  response: EngineResponse,
  createId: () => string,
  now: () => string,
): ChatMessage[] {
  const userMessage: ChatMessage = {
    id: createId(),
    role: "user",
    text: question,
    locale: "en",
    createdAt: now(),
  };
  const assistantMessage: ChatMessage = {
    id: createId(),
    role: "assistant",
    text: response.text,
    locale: "en",
    createdAt: now(),
    generation: response.generation,
    coverage: response.coverage,
    knowledgeEntryIds: response.knowledgeEntryIds,
    followUps: response.followUps,
    sections: response.sections,
  };
  return [...messages, userMessage, assistantMessage];
}
