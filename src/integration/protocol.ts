import type { GenerationId } from "../engines/types.ts";
import {
  MAX_COMPLETED_GAMES,
  generationForCompletedIds,
  isGenerationId,
  unknownGameIds,
} from "./gameMap.ts";
import {
  initialProgressState,
  type ProgressState,
  type SessionCursor,
} from "./progressState.ts";

export const MUSEUM_PROGRESS_TYPE = "MUSEUM_PROGRESS_UPDATE";
export const PROTOCOL_VERSION = 1;
export const MAX_EVENT_IDS = 40;
export const MAX_SESSIONS = 8;
export const MAX_ID_LENGTH = 80;

const idPattern = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;
const sentAtPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

export interface MuseumProgressMessage {
  type: typeof MUSEUM_PROGRESS_TYPE;
  version: typeof PROTOCOL_VERSION;
  eventId: string;
  sessionId: string;
  sequence: number;
  sentAt: string;
  payload: {
    completedGameIds: string[];
    completedGames: number;
    currentGeneration: GenerationId;
  };
}

export type RejectReason =
  | "unconfigured"
  | "origin"
  | "source"
  | "version"
  | "payload"
  | "duplicate"
  | "out_of_order"
  | "outdated";

export type MuseumDecision =
  | { status: "ignore" }
  | { status: "reject"; reason: RejectReason; state: ProgressState }
  | {
      status: "accept";
      state: ProgressState;
      evolved: boolean;
      unknownGameIds: string[];
    };

export function parseTrustedOrigins(raw: string | undefined): string[] {
  if (!raw || !raw.trim()) return [];
  const parts = raw.split(",").map((part) => part.trim()).filter((part) => part.length > 0);
  if (parts.length === 0) return [];
  const origins: string[] = [];
  for (const part of parts) {
    if (part.includes("*")) return [];
    const origin = exactOrigin(part);
    if (!origin) return [];
    origins.push(origin);
  }
  return [...new Set(origins)];
}

export function readTrustedOrigins(
  raw: string | undefined = import.meta.env.VITE_MUSEUM_ORIGIN,
): string[] {
  return parseTrustedOrigins(raw);
}

export function exactOrigin(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.origin === "null" || value !== url.origin) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function evaluateMuseumMessage(input: {
  data: unknown;
  origin: string;
  source: object | null;
  parent: object | null;
  self: object;
  trustedOrigins: readonly string[];
  state?: ProgressState;
}): MuseumDecision {
  const state = input.state ?? initialProgressState;
  const parsed = parseMuseumProgress(input.data);
  if (parsed.status === "ignore") return { status: "ignore" };
  if (
    input.source === null ||
    input.parent === null ||
    input.source !== input.parent ||
    input.source === input.self
  ) {
    return { status: "reject", reason: "source", state };
  }
  if (input.trustedOrigins.length === 0) {
    return { status: "reject", reason: "unconfigured", state };
  }
  if (!input.trustedOrigins.includes(input.origin)) {
    return { status: "reject", reason: "origin", state };
  }
  if (parsed.status === "reject") return { status: "reject", reason: parsed.reason, state };

  const message = parsed.message;
  if (state.eventIds.includes(message.eventId)) {
    return { status: "reject", reason: "duplicate", state };
  }
  const session = state.sessions.find((item) => item.id === message.sessionId);
  if (session && message.sequence <= session.sequence) {
    return { status: "reject", reason: "out_of_order", state };
  }

  const unlocked = message.payload.currentGeneration;
  if (session && unlocked < state.unlockedGeneration) {
    return { status: "reject", reason: "outdated", state };
  }

  const sessions = trimSessions([
    ...state.sessions.filter((item) => item.id !== message.sessionId),
    { id: message.sessionId, sequence: message.sequence },
  ]);
  return {
    status: "accept",
    evolved: unlocked > state.unlockedGeneration,
    unknownGameIds: unknownGameIds(message.payload.completedGameIds),
    state: {
      unlockedGeneration: unlocked,
      completedGameIds: [...message.payload.completedGameIds],
      completedGames: message.payload.completedGames,
      sessions,
      eventIds: [message.eventId, ...state.eventIds].slice(0, MAX_EVENT_IDS),
    },
  };
}

export function parseMuseumProgress(
  data: unknown,
):
  | { status: "ignore" }
  | { status: "reject"; reason: "version" | "payload" }
  | { status: "message"; message: MuseumProgressMessage } {
  if (!isRecord(data) || typeof data.type !== "string") return { status: "ignore" };
  if (data.type !== MUSEUM_PROGRESS_TYPE) return { status: "ignore" };
  if (data.version !== PROTOCOL_VERSION) return { status: "reject", reason: "version" };
  const message = readMessage(data);
  if (!message) return { status: "reject", reason: "payload" };
  return { status: "message", message };
}

function readMessage(data: Record<string, unknown>): MuseumProgressMessage | null {
  if (!isShortId(data.eventId) || !isShortId(data.sessionId) || !isSentAt(data.sentAt)) return null;
  if (!isSequence(data.sequence)) return null;
  if (!isRecord(data.payload)) return null;
  const ids = readGameIds(data.payload.completedGameIds);
  if (!ids) return null;
  const derived = generationForCompletedIds(ids);
  if (Object.hasOwn(data.payload, "completedGames")) {
    if (!isCount(data.payload.completedGames) || data.payload.completedGames !== ids.length) return null;
  }
  if (Object.hasOwn(data.payload, "currentGeneration")) {
    if (typeof data.payload.currentGeneration !== "number" || !isGenerationId(data.payload.currentGeneration)) {
      return null;
    }
    if (data.payload.currentGeneration !== derived) return null;
  }
  return {
    type: MUSEUM_PROGRESS_TYPE,
    version: PROTOCOL_VERSION,
    eventId: data.eventId,
    sessionId: data.sessionId,
    sequence: data.sequence,
    sentAt: data.sentAt,
    payload: {
      completedGameIds: ids,
      completedGames: ids.length,
      currentGeneration: derived,
    },
  };
}

function readGameIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length > MAX_COMPLETED_GAMES + 16) return null;
  if (value.length > 20) return null;
  const ids: string[] = [];
  for (const item of value) {
    if (!isShortId(item) || ids.includes(item)) return null;
    ids.push(item);
  }
  return ids;
}

function trimSessions(sessions: readonly SessionCursor[]): SessionCursor[] {
  return sessions.slice(-MAX_SESSIONS);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isShortId(value: unknown): value is string {
  return typeof value === "string" && idPattern.test(value) && value.length <= MAX_ID_LENGTH;
}

function isSentAt(value: unknown): value is string {
  return typeof value === "string" && sentAtPattern.test(value) && !Number.isNaN(Date.parse(value));
}

function isSequence(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 1_000_000;
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 20;
}
