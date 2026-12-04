import type {
  Coverage,
  EngineSection,
  GenerationId,
  Locale,
  RetrievalTrace,
} from "../../engines/types.ts";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  locale: Locale;
  createdAt: string;
  generation?: GenerationId;
  coverage?: Coverage;
  knowledgeEntryIds?: string[];
  followUps?: string[];
  sections?: EngineSection[];
  retrieval?: RetrievalTrace;
}
