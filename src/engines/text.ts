import { topicLabels, type TopicId } from "./topics.ts";
import {
  RECENT_MESSAGE_WINDOW,
  type ConversationTurn,
  type EngineResponse,
  type Locale,
} from "./types.ts";

export function normalizeMessage(text: string): string {
  return text
    .toLocaleLowerCase("en")
    .replace(/[\u2019']/g, "'")
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function hasPhrase(normalized: string, phrase: string): boolean {
  return ` ${normalized} `.includes(` ${phrase} `);
}

export function boundedRecent(
  messages: readonly ConversationTurn[],
): readonly ConversationTurn[] {
  return messages.slice(-RECENT_MESSAGE_WINDOW);
}

export function findLastUserTopic(
  messages: readonly ConversationTurn[],
  match: (text: string) => TopicId | null,
): TopicId | null {
  const recent = boundedRecent(messages);
  for (let index = recent.length - 1; index >= 0; index -= 1) {
    const turn = recent[index];
    if (!turn || turn.role !== "user") continue;
    const topic = match(turn.text);
    if (topic) return topic;
  }
  return null;
}

const supportedLocales: readonly Locale[] = ["en", "fr", "ar", "mey"];

export function applyLocale(response: EngineResponse, locale: Locale): EngineResponse {
  return supportedLocales.includes(locale) ? response : response;
}

export function topicLabel(topic: TopicId): string {
  return topicLabels[topic];
}
