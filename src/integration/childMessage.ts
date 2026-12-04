import type { EvolveProgressResultMessage, EvolveStateMessage } from "./channel.ts";
import { isGenerationId } from "./gameMap.ts";
import { exactOrigin } from "./protocol.ts";

const idPattern = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;
const childTypes = new Set(["EVOLVE_READY", "EVOLVE_STATE_UPDATE", "EVOLVE_PROGRESS_RESULT"]);

export type ChildDecision =
  | { status: "ignore" }
  | { status: "reject"; reason: "source" | "origin" | "version" | "payload" }
  | { status: "ready" }
  | { status: "result"; payload: EvolveProgressResultMessage["payload"] }
  | { status: "state"; payload: EvolveStateMessage["payload"] };

export function evaluateChildMessage(input: {
  data: unknown;
  origin: string;
  source: object | null;
  frame: object | null;
  expectedOrigin: string;
}): ChildDecision {
  if (!isRecord(input.data) || typeof input.data.type !== "string" || !childTypes.has(input.data.type)) {
    return { status: "ignore" };
  }
  if (input.source === null || input.frame === null || input.source !== input.frame) {
    return { status: "reject", reason: "source" };
  }
  if (exactOrigin(input.expectedOrigin) !== input.expectedOrigin || input.origin !== input.expectedOrigin) {
    return { status: "reject", reason: "origin" };
  }
  if (input.data.version !== 1) return { status: "reject", reason: "version" };
  if (!isProtocolId(input.data.instanceId)) return { status: "reject", reason: "payload" };
  if (input.data.type === "EVOLVE_READY") return { status: "ready" };
  if (input.data.type === "EVOLVE_STATE_UPDATE") {
    const payload = readStatePayload(input.data.payload);
    return payload ? { status: "state", payload } : { status: "reject", reason: "payload" };
  }
  const payload = readResultPayload(input.data.payload);
  return payload ? { status: "result", payload } : { status: "reject", reason: "payload" };
}

function readStatePayload(value: unknown): EvolveStateMessage["payload"] | null {
  if (!isRecord(value) || !isGenerationIdNumber(value.currentGeneration)) return null;
  const completedGameIds = readIds(value.completedGameIds);
  if (!completedGameIds || value.completedGames !== completedGameIds.length) return null;
  return {
    currentGeneration: value.currentGeneration,
    completedGameIds,
    completedGames: completedGameIds.length,
  };
}

function readResultPayload(value: unknown): EvolveProgressResultMessage["payload"] | null {
  if (!isRecord(value) || typeof value.accepted !== "boolean" || typeof value.evolved !== "boolean") {
    return null;
  }
  if (!isGenerationIdNumber(value.currentGeneration)) return null;
  if (value.accepted) {
    if (value.reason !== null) return null;
  } else if (typeof value.reason !== "string" || value.reason.length === 0 || value.reason.length > 40) {
    return null;
  }
  return {
    accepted: value.accepted,
    reason: value.accepted ? null : value.reason,
    currentGeneration: value.currentGeneration,
    evolved: value.evolved,
  };
}

function readIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length > 20) return null;
  const ids: string[] = [];
  for (const item of value) {
    if (!isProtocolId(item) || ids.includes(item)) return null;
    ids.push(item);
  }
  return ids;
}

function isProtocolId(value: unknown): value is string {
  return typeof value === "string" && idPattern.test(value);
}

function isGenerationIdNumber(value: unknown): value is 1 | 2 | 3 | 4 | 5 {
  return typeof value === "number" && isGenerationId(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
