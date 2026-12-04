import { describe, expect, it } from "vitest";
import { generation1 } from "./generation1.ts";
import { generation2 } from "./generation2.ts";
import { getEngine } from "./registry.ts";
import type { ConversationTurn, EngineRequest } from "./types.ts";

function ask(
  engine: { respond: (request: EngineRequest) => ReturnType<typeof generation1.respond> },
  message: string,
  recentMessages: readonly ConversationTurn[] = [],
  locale: EngineRequest["locale"] = "en",
) {
  return engine.respond({ message, locale, recentMessages });
}

describe("generation 1 rules", () => {
  it("returns the same response for the same input and context", () => {
    const request: EngineRequest = {
      message: "What is AI?",
      locale: "en",
      recentMessages: [],
    };
    expect(generation1.respond(request)).toEqual(generation1.respond(request));
  });

  it("matches greetings, help, and an honest miss", () => {
    expect(ask(generation1, "Hello").text).toContain("RULE MATCH: GREETING");
    expect(ask(generation1, "help").text).toContain("Turing");
    const missed = ask(generation1, "quantum blockchain");
    expect(missed.coverage).toBe("not_found");
    expect(missed.text).toContain("NO RULE MATCH");
    expect(missed.text.toLowerCase()).not.toContain("invented in");
  });

  it("classifies a smart computer only as a computer", () => {
    const response = ask(generation1, "smart computer");
    expect(response.text).toContain("COMPUTER");
    expect(response.text).toContain("SMART COMPUTER");
  });

  it("repeats the last topic and does not invent a new explanation", () => {
    const response = ask(generation1, "tell me more", [
      { role: "user", text: "What is ELIZA?" },
    ]);
    expect(response.text).toContain("repeating the same rule");
    expect(response.text).toContain("ELIZA");
    expect(response.sections).toBeUndefined();
  });

  it("does not keep a topic that has fallen outside the recent window", () => {
    const recentMessages: ConversationTurn[] = [
      { role: "user", text: "Turing" },
      { role: "user", text: "hello" },
      { role: "user", text: "hello" },
      { role: "user", text: "hello" },
      { role: "user", text: "hello" },
      { role: "user", text: "hello" },
      { role: "user", text: "hello" },
    ];
    expect(ask(generation1, "tell me more", recentMessages).text).toContain(
      "NO PREVIOUS TOPIC",
    );
  });

  it("stops at the first topic when a message names two", () => {
    const response = ask(generation1, "compare Turing and ELIZA");
    expect(response.text).toContain("first matching rule");
    expect(response.text).toContain("ELIZA");
  });

  it("states that it is not a language model", () => {
    expect(ask(generation1, "Are you a language model?").text).toContain(
      "not a language model",
    );
  });
});

describe("generation 2 intent and context", () => {
  it("is deterministic", () => {
    const request: EngineRequest = {
      message: "What's AI?",
      locale: "en",
      recentMessages: [],
    };
    expect(generation2.respond(request)).toEqual(generation2.respond(request));
  });

  it("classifies a definition, including a short synonym", () => {
    const response = ask(generation2, "What's AI?");
    expect(response.sections?.find((section) => section.heading === "Intent")?.body).toBe(
      "Definition",
    );
    expect(response.text).toContain("field concerned with machines");
    expect(response.sections?.find((section) => section.heading === "Limit")?.body).toContain(
      "not a machine-learning model",
    );
  });

  it("asks for clarification when two intents tie", () => {
    const response = ask(generation2, "what is the history");
    expect(response.text).toContain("definition and history");
    expect(response.sections?.find((section) => section.heading === "Intent")?.body).toBe(
      "Needs clarification",
    );
  });

  it("continues the previous topic on a short follow-up", () => {
    const response = ask(generation2, "tell me more", [
      { role: "user", text: "What is ELIZA?" },
    ]);
    expect(response.text).toContain("Continuing the previous topic: ELIZA");
    expect(response.sections?.find((section) => section.heading === "Intent")?.body).toBe(
      "Follow-up",
    );
  });

  it("compares two named topics and asks when only one is present", () => {
    const both = ask(generation2, "compare Turing and ELIZA");
    expect(both.text).toContain("Turing");
    expect(both.text).toContain("ELIZA");
    expect(both.sections?.find((section) => section.heading === "Intent")?.body).toBe(
      "Comparison",
    );
    expect(ask(generation2, "compare Turing").text).toContain("second topic");
  });

  it("uses an importance template instead of the definition", () => {
    const response = ask(generation2, "Why does ELIZA matter?");
    expect(response.sections?.find((section) => section.heading === "Intent")?.body).toBe(
      "Importance",
    );
    expect(response.text).toContain("Weizenbaum");
  });

  it("does not invent an answer for an unsupported subject", () => {
    const response = ask(generation2, "quantum blockchain");
    expect(response.coverage).toBe("not_found");
    expect(response.text).toContain("do not have a prepared template");
  });

  it("answers a greeting in the requested language", () => {
    const french = ask(generation2, "hello", [], "fr");
    const arabic = ask(generation2, "hello", [], "ar");
    const hassaniya = ask(generation2, "hello", [], "mey");
    expect(french.text).toContain("Bonjour");
    expect(french.text).not.toContain("Language note");
    expect(arabic.text).toContain("مرحبا");
    expect(hassaniya.text).toContain("السلام");
    expect(hassaniya.text).not.toBe(arabic.text);
    expect(hassaniya.text).not.toContain("not a Hassaniya reply");
  });
});

describe("generation differences", () => {
  it("answers the same ELIZA question with different methods", () => {
    const first = ask(generation1, "What is ELIZA?");
    const second = ask(generation2, "What is ELIZA?");
    expect(first.text).not.toBe(second.text);
    expect(first.text).toContain("RULE MATCH");
    expect(first.sections).toBeUndefined();
    expect(second.sections?.map((section) => section.heading)).toEqual([
      "Intent",
      "Topic",
      "Limit",
    ]);
    expect(second.text).toContain("Weizenbaum");
  });

  it("treats a follow-up as a repeat in generation 1 and a continuation in generation 2", () => {
    const context: ConversationTurn[] = [{ role: "user", text: "What is ELIZA?" }];
    const first = ask(generation1, "tell me more", context);
    const second = ask(generation2, "tell me more", context);
    expect(first.text).toContain("repeating the same rule");
    expect(second.text).toContain("Continuing the previous topic");
    expect(first.text).not.toBe(second.text);
  });
});

describe("engine registry", () => {
  it("returns every generation engine", () => {
    expect(getEngine(1).generation).toBe(1);
    expect(getEngine(2).generation).toBe(2);
    expect(getEngine(3).generation).toBe(3);
    expect(getEngine(4).generation).toBe(4);
    expect(getEngine(5).generation).toBe(5);
  });
});
