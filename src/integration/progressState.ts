import type { GenerationId } from "../engines/types.ts";
import { generationForCompletedIds } from "./gameMap.ts";

export interface SessionCursor {
  id: string;
  sequence: number;
}

export interface ProgressState {
  unlockedGeneration: GenerationId;
  completedGameIds: string[];
  completedGames: number;
  sessions: SessionCursor[];
  eventIds: string[];
}

export const initialProgressState: ProgressState = {
  unlockedGeneration: 1,
  completedGameIds: [],
  completedGames: 0,
  sessions: [],
  eventIds: [],
};

export function progressIsConsistent(state: ProgressState): boolean {
  return (
    state.completedGames === state.completedGameIds.length &&
    generationForCompletedIds(state.completedGameIds) === state.unlockedGeneration
  );
}
