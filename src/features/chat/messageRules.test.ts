import { describe, expect, it } from "vitest";
import {
  MAX_DRAFT_LENGTH,
  MAX_MESSAGE_LENGTH,
  limitDraft,
  validateOutgoingMessage,
} from "./messageRules.ts";

describe("outgoing messages", () => {
  it("rejects an empty message", () => {
    expect(validateOutgoingMessage("   ")).toEqual({
      ok: false,
      error: "Enter a message before sending.",
    });
  });

  it("accepts a message at the length limit and rejects one past it", () => {
    expect(validateOutgoingMessage("a".repeat(MAX_MESSAGE_LENGTH)).ok).toBe(true);
    expect(validateOutgoingMessage("a".repeat(MAX_MESSAGE_LENGTH + 1))).toMatchObject({
      ok: false,
    });
  });

  it("caps a very long draft", () => {
    expect(limitDraft("a".repeat(MAX_DRAFT_LENGTH + 50))).toHaveLength(MAX_DRAFT_LENGTH);
  });
});
