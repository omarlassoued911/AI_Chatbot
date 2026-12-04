import { HASSANIYA_GAP } from "./line.ts";

const arabicLetter = /\p{Script=Arabic}/u;

export interface PresentedHassaniya {
  prose: string;
  notice: string | null;
  fallback: string;
}

/**
 * Pulls English fallback copy out of a Hassaniya reply so the gap notice
 * stands on its own and the English text follows it as a separate block.
 */
export function presentHassaniya(text: string): PresentedHassaniya {
  if (!text.includes(HASSANIYA_GAP)) return { prose: text, notice: null, fallback: "" };
  const parts = text.split(HASSANIYA_GAP);
  let prose = parts[0] ?? "";
  const fallbacks: string[] = [];
  for (const part of parts.slice(1)) {
    const body = part.replace(/^\n/, "");
    const cut = body.search(arabicLetter);
    const end = cut === -1 ? body.length : cut;
    const fallback = body
      .slice(0, end)
      .replace(/\s*[»”"]\s*(?:\(\d{3,4}\))?\s*[.،:]?\s*$/u, "")
      .trim();
    if (fallback) {
      fallbacks.push(fallback);
      prose = prose.replace(/\s*(?:مع|نحو|إلى|الى|لـ)\s*$/u, ". ");
      prose = prose.replace(/\s*[«“"]\s*$/u, " ");
    }
    prose += body.slice(end);
  }
  prose = prose
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ ]{2,}/g, " ")
    .replace(/\s+([.،:])/g, "$1")
    .trim();
  if (/^[.\s،:]+$/u.test(prose)) prose = "";
  const fallback = [...new Set(fallbacks)].join("\n\n");
  return { prose, notice: HASSANIYA_GAP, fallback };
}
