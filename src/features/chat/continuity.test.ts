import { describe, expect, it } from "vitest";
import { generation3 } from "../../engines/generation3.ts";
import { appendRevisit, revisitQuestion } from "./continuity.ts";
import type { ChatMessage } from "./types.ts";
import {
  parseStoredConversation,
  toConversationRecord,
} from "../../storage/conversationRecord.ts";

const prior: ChatMessage[] = [
  {
    id: "u1",
    role: "user",
    text: "What is ELIZA?",
    locale: "en",
    createdAt: "2026-12-03T00:00:00.000Z",
  },
  {
    id: "a1",
    role: "assistant",
    text: "RULE MATCH: ELIZA. A prepared rule.",
    locale: "en",
    createdAt: "2026-12-03T00:00:01.000Z",
    generation: 1,
    coverage: "partial",
    knowledgeEntryIds: [],
  },
];

describe("conversation continuity", () => {
  it("offers the first question only when the active engine has changed", () => {
    expect(revisitQuestion(prior, 1)).toBeNull();
    expect(revisitQuestion(prior, 3)).toBe("What is ELIZA?");
    expect(revisitQuestion([], 3)).toBeNull();
  });

  it("adds a new generation 3 answer without rewriting the generation 1 reply", () => {
    const question = revisitQuestion(prior, 3);
    expect(question).toBe("What is ELIZA?");
    const response = generation3.respond({
      message: question ?? "",
      locale: "en",
      recentMessages: prior.map((message) => ({
        role: message.role,
        text: message.text,
        knowledgeEntryIds: message.knowledgeEntryIds,
      })),
    });
    const next = appendRevisit(prior, question ?? "", response, () => "new-id", () => "later");
    expect(prior).toHaveLength(2);
    expect(prior[1]?.generation).toBe(1);
    expect(prior[1]?.text).toContain("RULE MATCH");
    expect(next).toHaveLength(4);
    expect(next[0]).toEqual(prior[0]);
    expect(next[1]).toEqual(prior[1]);
    expect(next[2]?.role).toBe("user");
    expect(next[2]?.text).toBe("What is ELIZA?");
    expect(next[3]?.generation).toBe(3);
    expect(next[3]?.knowledgeEntryIds).toEqual(["eliza"]);
    expect(next[3]?.text).toContain("Communications of the ACM");
    // The button disappears after the revisit, and comes back when a newer generation unlocks.
    expect(revisitQuestion(next, 3)).toBeNull();
    expect(revisitQuestion(next, 4)).toBe("What is ELIZA?");
  });

  it("rejects a corrupt stored conversation and keeps a valid one", () => {
    expect(parseStoredConversation(null)).toEqual([]);
    expect(parseStoredConversation({ version: 2, messages: [] })).toBeNull();
    expect(parseStoredConversation({ version: 1, messages: [{ role: "user" }] })).toBeNull();
    const record = toConversationRecord(prior);
    expect(parseStoredConversation(record)).toEqual(prior);
  });
});
