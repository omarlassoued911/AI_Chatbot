import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { revisitQuestion } from "../features/chat/continuity.ts";
import type { ChatMessage } from "../features/chat/types.ts";
import { replyOrigin } from "./channel.ts";
import { generationForCompletedCount, placeholderGameOrder } from "./gameMap.ts";
import { initialProgressState, progressIsConsistent, type ProgressState } from "./progressState.ts";
import { evaluateMuseumMessage, parseTrustedOrigins, type MuseumProgressMessage } from "./protocol.ts";

const root = fileURLToPath(new URL("../..", import.meta.url));
const trusted = ["http://127.0.0.1:5173"];
const parent = { id: "parent-window" };
const self = { id: "evolve-window" };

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

function message(overrides: Partial<MuseumProgressMessage> = {}): MuseumProgressMessage {
  return {
    type: "MUSEUM_PROGRESS_UPDATE",
    version: 1,
    eventId: "evt-1",
    sessionId: "visit-1",
    sequence: 1,
    sentAt: "2026-12-03T23:00:00.000Z",
    payload: {
      completedGameIds: ["game-example-1", "game-example-2"],
      completedGames: 2,
      currentGeneration: 3,
    },
    ...overrides,
  };
}

function decide(
  data: unknown,
  state: ProgressState = initialProgressState,
  origin = trusted[0] ?? "",
  source: object | null = parent,
) {
  return evaluateMuseumMessage({
    data,
    origin,
    source,
    parent,
    self,
    trustedOrigins: trusted,
    state,
  });
}

describe("museum progress receiver", () => {
  it("unlocks generation 3 from two placeholder games and keeps the earlier reply", () => {
    expect(generationForCompletedCount(2)).toBe(3);
    const decision = decide(message());
    expect(decision.status).toBe("accept");
    if (decision.status !== "accept") return;
    expect(decision.evolved).toBe(true);
    expect(decision.state.unlockedGeneration).toBe(3);
    expect(decision.state.completedGameIds).toEqual(["game-example-1", "game-example-2"]);
    expect(progressIsConsistent(decision.state)).toBe(true);
    expect(prior[1]?.generation).toBe(1);
    expect(revisitQuestion(prior, decision.state.unlockedGeneration)).toBe("What is ELIZA?");
    expect(prior).toHaveLength(2);
  });

  it("rejects a suffix or different origin and a message from the wrong window", () => {
    expect(decide(message(), initialProgressState, "http://127.0.0.1:5173.evil").status).toBe("reject");
    expect(decide(message(), initialProgressState, "http://evil.127.0.0.1:5173").status).toBe("reject");
    expect(decide(message(), initialProgressState, "https://127.0.0.1:5173").status).toBe("reject");
    const wrongWindow = decide(message(), initialProgressState, trusted[0], { id: "other" });
    expect(wrongWindow).toMatchObject({ status: "reject", reason: "source" });
    expect(parseTrustedOrigins("*")).toEqual([]);
    expect(parseTrustedOrigins("https://museum.example/*")).toEqual([]);
    expect(parseTrustedOrigins("http://127.0.0.1:5173,*")).toEqual([]);
    expect(parseTrustedOrigins("http://127.0.0.1:5173, http://localhost:5173")).toEqual([
      "http://127.0.0.1:5173",
      "http://localhost:5173",
    ]);
    expect(replyOrigin(trusted, "https://museum.example")).toBeNull();
    expect(replyOrigin(trusted, "http://127.0.0.1:5173")).toBe("http://127.0.0.1:5173");
  });

  it("rejects malformed payloads, bad versions, and an unconfigured origin", () => {
    expect(decide({ type: "MUSEUM_PROGRESS_UPDATE", version: 2 })).toMatchObject({
      status: "reject",
      reason: "version",
    });
    expect(decide({ type: "MUSEUM_PROGRESS_UPDATE", version: 1 })).toMatchObject({
      status: "reject",
      reason: "payload",
    });
    const mismatched = message({
      payload: {
        completedGameIds: ["game-example-1"],
        completedGames: 1,
        currentGeneration: 5,
      },
    });
    expect(decide(mismatched)).toMatchObject({ status: "reject", reason: "payload" });
    expect(decide({ type: "OTHER" })).toEqual({ status: "ignore" });
    const closed = evaluateMuseumMessage({
      data: message(),
      origin: "http://127.0.0.1:5173",
      source: parent,
      parent,
      self,
      trustedOrigins: [],
    });
    expect(closed).toMatchObject({ status: "reject", reason: "unconfigured" });
  });

  it("rejects duplicate, out-of-order, and backwards snapshots without changing state", () => {
    const first = decide(message());
    expect(first.status).toBe("accept");
    if (first.status !== "accept") return;
    const duplicate = decide(message(), first.state);
    expect(duplicate).toMatchObject({ status: "reject", reason: "duplicate" });
    if (duplicate.status !== "reject") return;
    expect(duplicate.state).toEqual(first.state);

    const older = decide(message({ eventId: "evt-2", sequence: 1 }), first.state);
    expect(older).toMatchObject({ status: "reject", reason: "out_of_order" });

    const backwards = decide(
      message({
        eventId: "evt-3",
        sequence: 2,
        payload: {
          completedGameIds: [placeholderGameOrder[0]],
          completedGames: 1,
          currentGeneration: 2,
        },
      }),
      first.state,
    );
    expect(backwards).toMatchObject({ status: "reject", reason: "outdated" });
    if (backwards.status !== "reject") return;
    expect(backwards.state.unlockedGeneration).toBe(3);
  });

  it("keeps separate sequence counters when the session id changes", () => {
    const first = decide(message({ sequence: 4 }));
    expect(first.status).toBe("accept");
    if (first.status !== "accept") return;
    const nextSession = decide(
      message({
        eventId: "evt-9",
        sessionId: "visit-2",
        sequence: 1,
        payload: {
          completedGameIds: ["game-example-1", "game-example-2", "game-example-3"],
          completedGames: 3,
          currentGeneration: 4,
        },
      }),
      first.state,
    );
    expect(nextSession.status).toBe("accept");
    if (nextSession.status !== "accept") return;
    expect(nextSession.state.unlockedGeneration).toBe(4);
    const lateFirstSession = decide(
      message({
        eventId: "evt-10",
        sequence: 5,
        payload: {
          completedGameIds: ["game-example-1", "game-example-2", "game-example-3"],
          completedGames: 3,
          currentGeneration: 4,
        },
      }),
      nextSession.state,
    );
    expect(lateFirstSession).toMatchObject({ status: "accept", evolved: false });
    const repeatedSequence = decide(message({ eventId: "evt-11", sequence: 4 }), nextSession.state);
    expect(repeatedSequence).toMatchObject({ status: "reject", reason: "out_of_order" });
  });

  it("derives generation from the map and ignores unknown game ids", () => {
    const derived = decide({
      type: "MUSEUM_PROGRESS_UPDATE",
      version: 1,
      eventId: "evt-derived",
      sessionId: "visit-1",
      sequence: 1,
      sentAt: "2026-12-03T23:00:00.000Z",
      payload: { completedGameIds: ["game-example-4"] },
    });
    expect(derived).toMatchObject({
      status: "accept",
      evolved: true,
      state: { unlockedGeneration: 5, completedGames: 1 },
    });

    const unknown = decide(
      message({
        eventId: "evt-unknown",
        payload: {
          completedGameIds: ["game-example-1", "not-a-museum-game"],
          completedGames: 2,
          currentGeneration: 2,
        },
      }),
    );
    expect(unknown).toMatchObject({
      status: "accept",
      state: { unlockedGeneration: 2 },
      unknownGameIds: ["not-a-museum-game"],
    });
    expect(generationForCompletedCount(2)).toBe(3);
  });

  it("rejects the page talking to itself and lets a new visit replace the snapshot", () => {
    const page = { id: "same-window" };
    expect(
      evaluateMuseumMessage({
        data: message(),
        origin: trusted[0] ?? "",
        source: page,
        parent: page,
        self: page,
        trustedOrigins: trusted,
      }),
    ).toMatchObject({ status: "reject", reason: "source" });

    const first = decide(message());
    expect(first.status).toBe("accept");
    if (first.status !== "accept") return;
    const nextVisit = decide(
      message({
        eventId: "evt-fresh",
        sessionId: "visit-2",
        sequence: 1,
        payload: { completedGameIds: [], completedGames: 0, currentGeneration: 1 },
      }),
      first.state,
    );
    expect(nextVisit).toMatchObject({
      status: "accept",
      evolved: false,
      state: { unlockedGeneration: 1, completedGameIds: [] },
    });
  });

  it("does not restore an unlock from browser storage", () => {
    const hook = readFileSync(resolve(root, "src/integration/useMuseumProgress.ts"), "utf8");
    const database = readFileSync(resolve(root, "src/storage/conversationDb.ts"), "utf8");
    expect(hook).not.toContain("loadMuseumProgress");
    expect(hook).not.toContain("indexedDB");
    expect(database).not.toContain("museum-progress");
    expect(initialProgressState.unlockedGeneration).toBe(1);
  });
});

describe("production museum simulator exclusion", () => {
  it("keeps the simulator out of the chatbot entry", () => {
    const app = readFileSync(resolve(root, "src/app/App.tsx"), "utf8");
    const main = readFileSync(resolve(root, "src/main.tsx"), "utf8");
    const index = readFileSync(resolve(root, "index.html"), "utf8");
    const config = readFileSync(resolve(root, "vite.config.ts"), "utf8");
    expect(app).not.toContain("DEVELOPMENT SIMULATION");
    expect(app).not.toContain("DevSimulation");
    expect(app).not.toContain("simulator");
    expect(main).not.toContain("simulator");
    expect(index).not.toContain("simulator.html");
    expect(config).toContain("index.html");
    expect(config).not.toContain("simulator.html");
  });
});
