import { describe, expect, it } from "vitest";
import { generation4 } from "../engines/generation4.ts";
import { generation5 } from "../engines/generation5.ts";
import type { ChatMessage } from "../features/chat/types.ts";
import { parseStoredConversation, toConversationRecord } from "./conversationRecord.ts";

function assistantFrom(generation: 4 | 5, message: string): ChatMessage {
  const engine = generation === 4 ? generation4 : generation5;
  const response = engine.respond({ message, locale: "fr", recentMessages: [] });
  return {
    id: `a-${generation}`,
    role: "assistant",
    text: response.text,
    locale: "fr",
    createdAt: "2026-12-04T10:00:00.000Z",
    generation: response.generation,
    coverage: response.coverage,
    knowledgeEntryIds: response.knowledgeEntryIds,
    followUps: response.followUps,
    sections: response.sections,
  };
}

/** IndexedDB stores a structured clone; JSON round-tripping is a stricter stand-in. */
function reload(messages: ChatMessage[]) {
  return parseStoredConversation(JSON.parse(JSON.stringify(toConversationRecord(messages))));
}

describe("conversation reload", () => {
  it("keeps Generation 4 plan steps and Generation 5 fact/scenario/uncertainty sections", () => {
    const g4 = assistantFrom(4, "Plan a museum tour about ELIZA");
    const g5 = assistantFrom(5, "What is the future of the transistor?");
    expect(g4.sections?.some((section) => section.kind === "plan")).toBe(true);
    expect(g5.sections?.map((section) => section.kind)).toEqual(
      expect.arrayContaining(["fact", "scenario", "uncertainty"]),
    );

    const restored = reload([g4, g5]);
    expect(restored).toEqual([g4, g5]);
    expect(restored?.[0]?.sections).toEqual(g4.sections);
    expect(restored?.[1]?.sections).toEqual(g5.sections);
  });

  it("keeps the neural retrieval trace so the badge survives a reload", () => {
    const message: ChatMessage = {
      ...assistantFrom(4, "Plan a museum tour about ELIZA"),
      retrieval: { method: "semantic", score: 0.8612, entryId: "penicillin" },
    };
    expect(reload([message])?.[0]?.retrieval).toEqual(message.retrieval);
  });

  it("still reads conversations saved before sections were restored", () => {
    const old = {
      version: 1,
      messages: [
        { id: "u", role: "user", text: "Hi", locale: "en", createdAt: "2026-01-01T00:00:00.000Z" },
        {
          id: "a",
          role: "assistant",
          text: "RULE MATCH",
          locale: "en",
          createdAt: "2026-01-01T00:00:01.000Z",
          generation: 1,
          coverage: "partial",
        },
      ],
    };
    const restored = parseStoredConversation(old);
    expect(restored).toHaveLength(2);
    expect(restored?.[1]?.sections).toBeUndefined();
  });

  it("drops only malformed display metadata instead of wiping the conversation", () => {
    const base = assistantFrom(5, "What is the future of the transistor?");
    const corrupted = [
      { ...base, sections: [{ heading: "x", body: 3, kind: "fact" }], retrieval: { method: "magic", score: 2 } },
      { ...base, id: "b", sections: [{ heading: "x", body: "y", kind: "poem" }] },
    ];
    const restored = parseStoredConversation({ version: 1, messages: corrupted });
    expect(restored).toHaveLength(2);
    expect(restored?.[0]?.sections).toBeUndefined();
    expect(restored?.[0]?.retrieval).toBeUndefined();
    expect(restored?.[0]?.text).toBe(base.text);
    expect(restored?.[1]?.sections).toBeUndefined();
  });

  it("keeps the 100-message cap", () => {
    const many = Array.from({ length: 120 }, (_, index): ChatMessage => ({
      id: String(index),
      role: "user",
      text: `m${index}`,
      locale: "en",
      createdAt: "2026-01-01T00:00:00.000Z",
    }));
    const restored = reload(many);
    expect(restored).toHaveLength(100);
    expect(restored?.[0]?.text).toBe("m20");
  });
});
