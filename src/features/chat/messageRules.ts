import type { Locale } from "../../engines/types.ts";
import { tf } from "../../i18n/ui.ts";

export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_DRAFT_LENGTH = 4000;

export type OutgoingMessage =
  | { ok: true; text: string }
  | { ok: false; error: string };

export function limitDraft(input: string): string {
  return input.length > MAX_DRAFT_LENGTH ? input.slice(0, MAX_DRAFT_LENGTH) : input;
}

export function validateOutgoingMessage(input: string, locale: Locale = "en"): OutgoingMessage {
  const text = input.trim();
  if (!text) return { ok: false, error: tf(locale, "emptyMessage", {}) };
  if (text.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: tf(locale, "overLimit", { max: MAX_MESSAGE_LENGTH }),
    };
  }
  return { ok: true, text };
}
