import type { GenerationId } from "../engines/types.ts";

export interface GenerationSummary {
  id: GenerationId;
  era: string;
  method: string;
}

export const generations: readonly GenerationSummary[] = [
  { id: 1, era: "2006–2012", method: "Rules" },
  { id: 2, era: "2013–2020", method: "Intent + context" },
  { id: 3, era: "2021–2026", method: "Local knowledge" },
  { id: 4, era: "2027–2035", method: "Workflow planner" },
  { id: 5, era: "2036–2046", method: "Fact + future scenarios" },
];

export const generationCapability: Record<GenerationId, string> = {
  1: "It matches a small set of prepared rules and labels the match.",
  2: "It recognizes the intent, keeps the recent topic, and fills a template.",
  3: "It retrieves a reviewed local entry and cites the stored source.",
  4: "It builds a museum tour, connects stored related entries, and writes a learning plan.",
  5: "It separates reviewed facts from one speculative scenario and says what remains uncertain.",
};

export function generationStatus(
  id: GenerationId,
  active: GenerationId,
): "active" | "available" | "locked" {
  if (id === active) return "active";
  if (id < active) return "available";
  return "locked";
}

const statusLabels = {
  active: "Active",
  available: "Available",
  locked: "Locked",
} as const;

export function generationStatusLabel(
  id: GenerationId,
  active: GenerationId,
): string {
  return statusLabels[generationStatus(id, active)];
}
