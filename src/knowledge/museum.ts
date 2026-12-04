import rawMuseum from "../../innovations_rag_fr_improved_v1.1.json";
import type { Locale } from "../engines/types.ts";
import type { EpistemicStatus, KnowledgeCategory, KnowledgeEntry, KnowledgeLink } from "./schema.ts";

type MuseumField = "summary" | "historicalContext" | "whyItMatters" | "impact";

export interface MuseumGame {
  titre_fr: string;
  genre_fr?: string;
  objectif_fr?: string;
  scenarios_fr?: readonly string[];
  mecanique_fr?: readonly string[];
  score_fr?: readonly string[];
  note_fr?: string;
}

export interface MuseumSource {
  url: string;
  kind: string;
  verified_for: string;
}

export interface MuseumRelation {
  type: string;
  cible: string;
  description_fr: string;
}

export interface MuseumInnovation {
  id: string;
  slug: string;
  year: number;
  type: "historique" | "fiction_future";
  title_fr: string;
  innovation_fr: string;
  description_fr: string;
  impact_fr: string;
  jeu: MuseumGame | null;
  relations: readonly MuseumRelation[];
  tags: readonly string[];
  i18n: {
    en: { title: string; summary: string };
    fr: { title: string; summary: string };
    ar: { title: string; summary: string };
    mey: { status: string; title: null; summary: null };
  };
  search_metadata: {
    aliases: Record<"en" | "fr" | "ar" | "mey", readonly string[]>;
    keywords: Record<"en" | "fr" | "ar" | "mey", readonly string[]>;
    mey_review_status: string;
  };
  sources: readonly MuseumSource[];
  epistemic_status: EpistemicStatus;
  game_status: "defined" | "not_defined";
}

const expectedIds = ["H01", "H02", "H03", "H04", "H05", "H06", "H07", "H08", "F01", "F02", "F03", "F04"] as const;

const categoryById: Record<(typeof expectedIds)[number], KnowledgeCategory> = {
  H01: "computing",
  H02: "biology",
  H03: "ai",
  H04: "ai",
  H05: "communication",
  H06: "computing",
  H07: "ai",
  H08: "biology",
  F01: "computing",
  F02: "communication",
  F03: "medicine",
  F04: "communication",
};

const spellingAliases: Record<string, readonly string[]> = {
  H08: ["ألفاغولد", "الفاغولد", "alpha fold"],
  F01: ["underwater data centers", "underwater data centres"],
};

function asRecord(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`Museum record ${label} is not an object`);
  }
  return value as Record<string, unknown>;
}

function asString(value: unknown, label: string): string {
  if (typeof value !== "string" || value.trim().length === 0) throw new Error(`Museum field ${label} is empty`);
  return value;
}

function asStringList(value: unknown, label: string): string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new Error(`Museum field ${label} is not a string list`);
  }
  return value as string[];
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

function parseGame(value: unknown, id: string): MuseumGame | null {
  if (value === null) return null;
  const game = asRecord(value, `${id}.jeu`);
  const list = (field: string) => (Array.isArray(game[field]) ? asStringList(game[field], `${id}.jeu.${field}`) : undefined);
  return {
    titre_fr: asString(game.titre_fr, `${id}.jeu.titre_fr`),
    ...(optionalString(game.genre_fr) ? { genre_fr: optionalString(game.genre_fr) } : {}),
    ...(optionalString(game.objectif_fr) ? { objectif_fr: optionalString(game.objectif_fr) } : {}),
    ...(list("scenarios_fr") ? { scenarios_fr: list("scenarios_fr") } : {}),
    ...(list("mecanique_fr") ? { mecanique_fr: list("mecanique_fr") } : {}),
    ...(list("score_fr") ? { score_fr: list("score_fr") } : {}),
    ...(optionalString(game.note_fr) ? { note_fr: optionalString(game.note_fr) } : {}),
  };
}

function parseLocaleText(value: unknown, id: string, locale: "en" | "fr" | "ar"): { title: string; summary: string } {
  const record = asRecord(value, `${id}.i18n.${locale}`);
  return {
    title: asString(record.title, `${id}.i18n.${locale}.title`),
    summary: asString(record.summary, `${id}.i18n.${locale}.summary`),
  };
}

function parseMuseumFile(value: unknown): MuseumInnovation[] {
  const root = asRecord(value, "file");
  if (!Array.isArray(root.innovations)) throw new Error("Museum file has no innovations array");
  const parsed = root.innovations.map((item) => {
    const record = asRecord(item, "innovation");
    const id = asString(record.id, "id");
    const i18n = asRecord(record.i18n, `${id}.i18n`);
    const mey = asRecord(i18n.mey, `${id}.i18n.mey`);
    if (mey.title !== null || mey.summary !== null) {
      throw new Error(`${id} Hassaniya text must stay empty until a native review supplies it`);
    }
    const search = asRecord(record.search_metadata, `${id}.search_metadata`);
    const aliases = asRecord(search.aliases, `${id}.aliases`);
    const keywords = asRecord(search.keywords, `${id}.keywords`);
    const sources = Array.isArray(record.sources)
      ? record.sources.map((source, index) => {
          const item = asRecord(source, `${id}.sources.${index}`);
          return {
            url: asString(item.url, `${id}.sources.${index}.url`),
            kind: asString(item.kind, `${id}.sources.${index}.kind`),
            verified_for: asString(item.verified_for, `${id}.sources.${index}.verified_for`),
          };
        })
      : [];
    const relations = Array.isArray(record.relations)
      ? record.relations.map((relation, index) => {
          const item = asRecord(relation, `${id}.relations.${index}`);
          return {
            type: asString(item.type, `${id}.relations.${index}.type`),
            cible: asString(item.cible, `${id}.relations.${index}.cible`),
            description_fr: asString(item.description_fr, `${id}.relations.${index}.description_fr`),
          };
        })
      : [];
    const type = record.type === "historique" || record.type === "fiction_future" ? record.type : null;
    const epistemic = record.epistemic_status === "historical" || record.epistemic_status === "fictional_scenario"
      ? record.epistemic_status
      : null;
    const gameStatus = record.game_status === "defined" || record.game_status === "not_defined" ? record.game_status : null;
    if (!type || !epistemic || !gameStatus || typeof record.year !== "number") {
      throw new Error(`Museum entry ${id} is missing year, type, or status`);
    }
    const jeu = parseGame(record.jeu, id);
    if ((jeu === null) !== (gameStatus === "not_defined")) {
      throw new Error(`${id} game brief does not match game_status`);
    }
    return {
      id,
      slug: asString(record.slug, `${id}.slug`),
      year: record.year,
      type,
      title_fr: asString(record.title_fr, `${id}.title_fr`),
      innovation_fr: asString(record.innovation_fr, `${id}.innovation_fr`),
      description_fr: asString(record.description_fr, `${id}.description_fr`),
      impact_fr: asString(record.impact_fr, `${id}.impact_fr`),
      jeu,
      relations,
      tags: asStringList(record.tags, `${id}.tags`),
      i18n: {
        en: parseLocaleText(i18n.en, id, "en"),
        fr: parseLocaleText(i18n.fr, id, "fr"),
        ar: parseLocaleText(i18n.ar, id, "ar"),
        mey: { status: asString(mey.status, `${id}.i18n.mey.status`), title: null, summary: null },
      },
      search_metadata: {
        aliases: {
          en: asStringList(aliases.en, `${id}.aliases.en`),
          fr: asStringList(aliases.fr, `${id}.aliases.fr`),
          ar: asStringList(aliases.ar, `${id}.aliases.ar`),
          mey: asStringList(aliases.mey, `${id}.aliases.mey`),
        },
        keywords: {
          en: asStringList(keywords.en, `${id}.keywords.en`),
          fr: asStringList(keywords.fr, `${id}.keywords.fr`),
          ar: asStringList(keywords.ar, `${id}.keywords.ar`),
          mey: asStringList(keywords.mey, `${id}.keywords.mey`),
        },
        mey_review_status: asString(search.mey_review_status, `${id}.mey_review_status`),
      },
      sources,
      epistemic_status: epistemic,
      game_status: gameStatus,
    } satisfies MuseumInnovation;
  });
  const ids = parsed.map((item) => item.id);
  const expected = new Set<string>(expectedIds);
  if (ids.length !== expected.size || new Set(ids).size !== ids.length || ids.some((id) => !expected.has(id))) {
    throw new Error(`Museum ids changed: ${ids.join(",")}`);
  }
  const idSet = new Set(ids);
  for (const item of parsed) {
    for (const relation of item.relations) {
      if (!idSet.has(relation.cible) || relation.cible === item.id) {
        throw new Error(`${item.id} relation ${relation.cible} is not a museum id`);
      }
    }
  }
  return parsed;
}

function properTokens(text: string): string[] {
  return text.split(/[^\p{L}\p{N}]+/u).filter((word) => word.length >= 4 && (/[A-Z]/.test(word) || /\d/.test(word)));
}

function searchAliases(record: MuseumInnovation): string[] {
  const phrases = [
    record.i18n.en.title,
    record.i18n.fr.title,
    record.i18n.ar.title,
    record.title_fr,
    ...record.search_metadata.aliases.en,
    ...record.search_metadata.aliases.fr,
    ...record.search_metadata.aliases.ar,
    ...record.search_metadata.keywords.en,
    ...record.search_metadata.keywords.fr,
    ...record.search_metadata.keywords.ar,
    ...properTokens(record.i18n.en.title),
    ...properTokens(record.title_fr),
    ...(spellingAliases[record.id] ?? []),
  ];
  return [...new Set(phrases.map((phrase) => phrase.trim()).filter((phrase) => phrase.length >= 3))];
}

const records = parseMuseumFile(rawMuseum);
const byId = new Map(records.map((record) => [record.id, record]));

function toKnowledgeEntry(record: MuseumInnovation): KnowledgeEntry {
  const links: KnowledgeLink[] = record.relations.map((relation) => ({
    id: relation.cible,
    relation: relation.type,
    note: relation.description_fr,
  }));
  return {
    id: record.id,
    title: record.i18n.en.title,
    year: record.year,
    yearLabel: String(record.year),
    peopleOrOrganizations: [],
    category: categoryById[record.id as (typeof expectedIds)[number]],
    summary: record.i18n.en.summary,
    historicalContext: record.i18n.en.summary,
    whyItMatters: record.i18n.en.summary,
    impact: "",
    relatedEntryIds: links.map((link) => link.id),
    links,
    aliases: searchAliases(record),
    namePhrases: [record.i18n.en.title, record.title_fr, record.i18n.ar.title],
    translations: {
      fr: { summary: record.innovation_fr },
      ar: { summary: record.i18n.ar.summary },
    },
    sources: record.sources.map((source) => ({
      title: source.kind,
      publisher: source.verified_for,
      url: source.url,
    })),
    contentStatus: "partial_translation",
    epistemicStatus: record.epistemic_status,
  };
}

export const museumRecords: readonly MuseumInnovation[] = records;

export const museumKnowledgeEntries: readonly KnowledgeEntry[] = records.map(toKnowledgeEntry);

export function museumRecord(id: string): MuseumInnovation | undefined {
  return byId.get(id);
}

export function museumChronological(): readonly MuseumInnovation[] {
  return [...records].sort((left, right) => left.year - right.year || left.id.localeCompare(right.id));
}

export function isMuseumId(id: string): boolean {
  return byId.has(id);
}

export function museumTitle(id: string, locale: Locale): string | null | undefined {
  const record = byId.get(id);
  if (!record) return undefined;
  if (locale === "en") return record.i18n.en.title;
  if (locale === "fr") return record.title_fr;
  if (locale === "ar") return record.i18n.ar.title;
  return null;
}

export function museumField(id: string, locale: Locale, field: MuseumField): string | undefined {
  const record = byId.get(id);
  if (!record || locale === "en" || locale === "mey") return undefined;
  if (locale === "ar") return record.i18n.ar.summary;
  if (field === "summary") return record.innovation_fr;
  if (field === "historicalContext") return record.description_fr;
  if (field === "whyItMatters" || field === "impact") return record.impact_fr;
  return record.innovation_fr;
}
