import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { placeholderGameOrder } from "../integration/gameMap.ts";
import { initialProgressState } from "../integration/progressState.ts";
import { evaluateMuseumMessage } from "../integration/protocol.ts";
import { evaluateChildMessage } from "../integration/childMessage.ts";
import { mismatchedGenerationMessage, progressMessage } from "./messages.ts";

const root = fileURLToPath(new URL("../..", import.meta.url));
const parent = { id: "parent" };
const origin = "http://127.0.0.1:5173";

describe("development museum simulator", () => {
  it("sends a parent message the receiver accepts for the next placeholder game", () => {
    const message = progressMessage({
      eventId: "evt-sim",
      sessionId: "dev-session",
      sequence: 1,
      completedGameIds: [placeholderGameOrder[0], placeholderGameOrder[1]],
    });
    expect(message.payload.completedGames).toBe(2);
    expect(message.payload.currentGeneration).toBe(3);
    const decision = evaluateMuseumMessage({
      data: message,
      origin,
      source: parent,
      parent,
      self: { id: "evolve" },
      trustedOrigins: [origin],
      state: initialProgressState,
    });
    expect(decision).toMatchObject({
      status: "accept",
      evolved: true,
      state: { unlockedGeneration: 3 },
    });
  });

  it("builds the rejected cases the simulator buttons send", () => {
    const base = {
      eventId: "evt-bad",
      sessionId: "dev-session",
      sequence: 2,
      completedGameIds: [placeholderGameOrder[0]] as const,
    };
    const mismatched = mismatchedGenerationMessage(base);
    expect(
      evaluateMuseumMessage({
        data: mismatched,
        origin,
        source: parent,
        parent,
        self: { id: "evolve" },
        trustedOrigins: [origin],
      }),
    ).toMatchObject({ status: "reject", reason: "payload" });

    const version = { ...progressMessage(base), version: 99 };
    expect(
      evaluateMuseumMessage({
        data: version,
        origin,
        source: parent,
        parent,
        self: { id: "evolve" },
        trustedOrigins: [origin],
      }),
    ).toMatchObject({ status: "reject", reason: "version" });
  });

  it("requires the parent to validate messages from the iframe", () => {
    const frame = { id: "frame" };
    expect(
      evaluateChildMessage({
        data: { type: "EVOLVE_READY", version: 1, instanceId: "evolve-1" },
        origin,
        source: frame,
        frame,
        expectedOrigin: origin,
      }),
    ).toEqual({ status: "ready" });
    expect(
      evaluateChildMessage({
        data: { type: "EVOLVE_READY", version: 1, instanceId: "evolve-1" },
        origin: "https://museum.example",
        source: frame,
        frame,
        expectedOrigin: origin,
      }),
    ).toMatchObject({ status: "reject", reason: "origin" });
    expect(
      evaluateChildMessage({
        data: { type: "EVOLVE_PROGRESS_RESULT", version: 2, instanceId: "evolve-1" },
        origin,
        source: frame,
        frame,
        expectedOrigin: origin,
      }),
    ).toMatchObject({ status: "reject", reason: "version" });
    expect(
      evaluateChildMessage({
        data: { type: "NOT_EVOLVE", version: 1 },
        origin,
        source: frame,
        frame,
        expectedOrigin: origin,
      }),
    ).toEqual({ status: "ignore" });
  });

  it("is labeled as development simulation and is not a chatbot control", () => {
    const page = readFileSync(resolve(root, "simulator.html"), "utf8");
    const ui = readFileSync(resolve(root, "src/simulator/SimulatorApp.tsx"), "utf8");
    expect(page).toContain("/src/simulator/main.tsx");
    expect(ui).toContain("DEVELOPMENT SIMULATION — NOT REAL MUSEUM PROGRESS");
    expect(ui).toContain("<iframe");
    expect(ui).toContain("postMessage");
    expect(ui).not.toContain('targetOrigin: "*"');
    expect(ui).not.toContain('postMessage(data, "*")');
  });

  it("is absent from a production bundle when one has been built", () => {
    const assets = resolve(root, "dist/assets");
    if (!existsSync(assets)) return;
    const files = readdirSync(assets).filter((name) => name.endsWith(".js") || name.endsWith(".css"));
    expect(files.length).toBeGreaterThan(0);
    for (const name of files) {
      const text = readFileSync(resolve(assets, name), "utf8");
      expect(text).not.toContain("DEVELOPMENT SIMULATION");
      expect(text).not.toContain("SIMULATION — NOT REAL MUSEUM PROGRESS");
    }
  });
});
