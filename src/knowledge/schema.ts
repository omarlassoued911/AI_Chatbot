import type { Locale } from "../engines/types.ts";

export const knowledgeCategories = [
  "computing",
  "ai",
  "medicine",
  "communication",
  "biology",
  "robotics",
] as const;

export type KnowledgeCategory = (typeof knowledgeCategories)[number];

export interface KnowledgeSource {
  title: string;
  publisher: string;
  url: string;
  note?: string;
}

export type EpistemicStatus = "historical" | "fictional_scenario";

export interface KnowledgeLink {
  id: string;
  relation: string;
  note: string;
}

export interface KnowledgeEntry {
  id: string;
  title: string;
  year: number;
  yearLabel: string;
  peopleOrOrganizations: readonly string[];
  category: KnowledgeCategory;
  summary: string;
  historicalContext: string;
  whyItMatters: string;
  impact: string;
  relatedEntryIds: readonly string[];
  links?: readonly KnowledgeLink[];
  aliases: readonly string[];
  namePhrases?: readonly string[];
  translations: Partial<Record<Exclude<Locale, "en">, { summary: string }>>;
  sources: readonly KnowledgeSource[];
  contentStatus: "reviewed" | "partial_translation" | "needs_review";
  epistemicStatus?: EpistemicStatus;
}

export interface ScoredEntry {
  entry: KnowledgeEntry;
  score: number;
}
