import type { GenerationId } from "../engines/types.ts";

/**
 * PLACEHOLDER game-to-generation map.
 * These IDs are not real museum games. Replace this object when the museum
 * team confirms its game IDs. Generation 1 needs no completed game.
 * A game unlocks the generation stored here; the count is not assumed to
 * equal the generation number.
 */
export const gameGenerationMap: Readonly<Record<string, GenerationId>> = {
  "game-example-1": 2,
  "game-example-2": 3,
  "game-example-3": 4,
  "game-example-4": 5,
};

export const placeholderGameOrder = [
  "game-example-1",
  "game-example-2",
  "game-example-3",
  "game-example-4",
] as const;

export const MAX_COMPLETED_GAMES = placeholderGameOrder.length;

export function isGenerationId(value: number): value is GenerationId {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function generationForCompletedCount(count: number): GenerationId | null {
  if (!Number.isInteger(count) || count < 0 || count > MAX_COMPLETED_GAMES) return null;
  if (count === 0) return 1;
  const id = placeholderGameOrder[count - 1];
  if (!id) return null;
  return gameGenerationMap[id] ?? null;
}

export function generationForCompletedIds(ids: readonly string[]): GenerationId {
  let generation: GenerationId = 1;
  for (const id of ids) {
    const mapped = gameGenerationMap[id];
    if (mapped !== undefined && mapped > generation) generation = mapped;
  }
  return generation;
}

export function unknownGameIds(ids: readonly string[]): string[] {
  return ids.filter((id) => gameGenerationMap[id] === undefined);
}
