import { generationForCompletedIds } from "../integration/gameMap.ts";
import {
  MUSEUM_PROGRESS_TYPE,
  PROTOCOL_VERSION,
  type MuseumProgressMessage,
} from "../integration/protocol.ts";

export function progressMessage(input: {
  eventId: string;
  sessionId: string;
  sequence: number;
  completedGameIds: readonly string[];
  sentAt?: string;
}): MuseumProgressMessage {
  const completedGameIds = [...input.completedGameIds];
  return {
    type: MUSEUM_PROGRESS_TYPE,
    version: PROTOCOL_VERSION,
    eventId: input.eventId,
    sessionId: input.sessionId,
    sequence: input.sequence,
    sentAt: input.sentAt ?? "2026-12-03T23:00:00.000Z",
    payload: {
      completedGameIds,
      completedGames: completedGameIds.length,
      currentGeneration: generationForCompletedIds(completedGameIds),
    },
  };
}

export function mismatchedGenerationMessage(input: {
  eventId: string;
  sessionId: string;
  sequence: number;
  completedGameIds: readonly string[];
}): MuseumProgressMessage {
  const message = progressMessage(input);
  const currentGeneration = message.payload.currentGeneration === 5 ? 1 : 5;
  return {
    ...message,
    payload: { ...message.payload, currentGeneration },
  };
}
