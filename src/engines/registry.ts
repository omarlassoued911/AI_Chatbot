import { generation1 } from "./generation1.ts";
import { generation2 } from "./generation2.ts";
import { generation3 } from "./generation3.ts";
import { generation4 } from "./generation4.ts";
import { generation5 } from "./generation5.ts";
import type { GenerationId, ResponseEngine } from "./types.ts";

const engines: Record<GenerationId, ResponseEngine> = {
  1: generation1,
  2: generation2,
  3: generation3,
  4: generation4,
  5: generation5,
};

export function getEngine(generation: GenerationId): ResponseEngine {
  return engines[generation];
}
