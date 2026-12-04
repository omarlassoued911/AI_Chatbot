import type { GenerationId } from "../engines/types.ts";
import { exactOrigin } from "./protocol.ts";

export interface EvolveReadyMessage {
  type: "EVOLVE_READY";
  version: 1;
  instanceId: string;
}

export interface EvolveStateMessage {
  type: "EVOLVE_STATE_UPDATE";
  version: 1;
  instanceId: string;
  payload: {
    currentGeneration: GenerationId;
    completedGameIds: string[];
    completedGames: number;
  };
}

export interface EvolveProgressResultMessage {
  type: "EVOLVE_PROGRESS_RESULT";
  version: 1;
  instanceId: string;
  payload: {
    accepted: boolean;
    reason: string | null;
    currentGeneration: GenerationId;
    evolved: boolean;
  };
}

export function evolveReadyMessage(instanceId: string): EvolveReadyMessage {
  return { type: "EVOLVE_READY", version: 1, instanceId };
}

export function evolveStateMessage(
  instanceId: string,
  generation: GenerationId,
  completedGameIds: readonly string[],
  completedGames: number,
): EvolveStateMessage {
  return {
    type: "EVOLVE_STATE_UPDATE",
    version: 1,
    instanceId,
    payload: {
      currentGeneration: generation,
      completedGameIds: [...completedGameIds],
      completedGames,
    },
  };
}

export function evolveProgressResult(input: {
  instanceId: string;
  accepted: boolean;
  reason: string | null;
  currentGeneration: GenerationId;
  evolved: boolean;
}): EvolveProgressResultMessage {
  return {
    type: "EVOLVE_PROGRESS_RESULT",
    version: 1,
    instanceId: input.instanceId,
    payload: {
      accepted: input.accepted,
      reason: input.reason,
      currentGeneration: input.currentGeneration,
      evolved: input.evolved,
    },
  };
}

export function replyOrigin(trustedOrigins: readonly string[], receivedOrigin: string): string | null {
  if (!trustedOrigins.includes(receivedOrigin)) return null;
  return exactOrigin(receivedOrigin);
}

export function postToParent(parent: Window, origin: string, message: object): boolean {
  if (parent === window) return false;
  if (origin.includes("*") || exactOrigin(origin) !== origin) return false;
  try {
    parent.postMessage(message, origin);
    return true;
  } catch {
    return false;
  }
}
