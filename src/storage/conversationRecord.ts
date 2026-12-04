import type { Coverage, EngineSection, GenerationId, Locale, RetrievalTrace } from "../engines/types.ts";
import type { ChatMessage } from "../features/chat/types.ts";

export const CONVERSATION_RECORD_VERSION = 1;
export const MAX_STORED_MESSAGES = 100;

export interface ConversationRecord {
  version: typeof CONVERSATION_RECORD_VERSION;
  messages: ChatMessage[];
}

const locales = new Set<Locale>(["en", "fr", "ar", "mey"]);
const generations = new Set<GenerationId>([1, 2, 3, 4, 5]);
const coverages = new Set<Coverage>(["grounded", "partial", "not_found"]);
const sectionKinds = new Set<EngineSection["kind"]>(["fact", "plan", "scenario", "uncertainty"]);
const MAX_SECTIONS = 12;
const MAX_SECTION_TEXT = 4000;

export function parseStoredConversation(value: unknown): ChatMessage[] | null {
  if (value == null) return [];
  if (typeof value !== "object") return null;
  const record = value as { version?: unknown; messages?: unknown };
  if (record.version !== CONVERSATION_RECORD_VERSION || !Array.isArray(record.messages)) {
    return null;
  }
  if (record.messages.length > MAX_STORED_MESSAGES) return null;
  const messages: ChatMessage[] = [];
  for (const item of record.messages) {
    const parsed = parseMessage(item);
    if (!parsed) return null;
    messages.push(parsed);
  }
  return messages;
}

export function toConversationRecord(messages: readonly ChatMessage[]): ConversationRecord {
  return {
    version: CONVERSATION_RECORD_VERSION,
    messages: messages.slice(-MAX_STORED_MESSAGES),
  };
}

function parseMessage(value: unknown): ChatMessage | null {
  if (typeof value !== "object" || value === null) return null;
  const message = value as Partial<ChatMessage>;
  if (message.role !== "user" && message.role !== "assistant") return null;
  if (typeof message.id !== "string" || typeof message.text !== "string") return null;
  if (typeof message.createdAt !== "string" || !message.locale || !locales.has(message.locale)) {
    return null;
  }
  if (message.text.length > 4000) return null;
  const parsed: ChatMessage = {
    id: message.id,
    role: message.role,
    text: message.text,
    locale: message.locale,
    createdAt: message.createdAt,
  };
  if (message.generation !== undefined) {
    if (!generations.has(message.generation)) return null;
    parsed.generation = message.generation;
  }
  if (message.coverage !== undefined) {
    if (!coverages.has(message.coverage)) return null;
    parsed.coverage = message.coverage;
  }
  if (message.knowledgeEntryIds !== undefined) {
    if (!isStringList(message.knowledgeEntryIds)) return null;
    parsed.knowledgeEntryIds = message.knowledgeEntryIds;
  }
  if (message.followUps !== undefined) {
    if (!isStringList(message.followUps)) return null;
    parsed.followUps = message.followUps;
  }
  // Optional display metadata added after version 1 shipped. A malformed value drops only
  // that field, so an older or partly corrupted record never wipes the whole conversation.
  const sections = parseSections(message.sections);
  if (sections) parsed.sections = sections;
  const retrieval = parseRetrieval(message.retrieval);
  if (retrieval) parsed.retrieval = retrieval;
  return parsed;
}

function parseSections(value: unknown): EngineSection[] | undefined {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_SECTIONS) return undefined;
  const sections: EngineSection[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) return undefined;
    const { heading, body, kind } = item as Partial<EngineSection>;
    if (typeof heading !== "string" || typeof body !== "string") return undefined;
    if (heading.length > MAX_SECTION_TEXT || body.length > MAX_SECTION_TEXT) return undefined;
    if (!kind || !sectionKinds.has(kind)) return undefined;
    sections.push({ heading, body, kind });
  }
  return sections;
}

function parseRetrieval(value: unknown): RetrievalTrace | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { method, score, entryId } = value as Partial<RetrievalTrace>;
  if (method !== "semantic" || typeof entryId !== "string" || entryId.length > 64) return undefined;
  if (typeof score !== "number" || !Number.isFinite(score) || score < -1 || score > 1) return undefined;
  return { method, score, entryId };
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}
