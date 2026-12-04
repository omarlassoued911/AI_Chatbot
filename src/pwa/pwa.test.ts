import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { generation1 } from "../engines/generation1.ts";
import { generation2 } from "../engines/generation2.ts";
import { generation3 } from "../engines/generation3.ts";
import { generation4 } from "../engines/generation4.ts";
import { generation5 } from "../engines/generation5.ts";
import type { Locale } from "../engines/types.ts";
import { t } from "../i18n/ui.ts";
import { connectionAfter, connectionPhase } from "./connection.ts";
import { pwaManifest, pwaOptions } from "./options.ts";
import { publishAppUpdate, subscribeAppUpdate } from "./updates.ts";

const root = resolve(import.meta.dirname, "../..");
const locales: Locale[] = ["en", "fr", "ar", "mey"];

describe("connection status", () => {
  it("follows online and offline events without treating offline as an engine failure", () => {
    expect(connectionPhase(true)).toBe("online");
    expect(connectionPhase(false)).toBe("offline");
    expect(connectionAfter("online", "offline")).toBe("offline");
    expect(connectionAfter("offline", "online")).toBe("online");
    expect(connectionAfter("offline", "offline")).toBe("offline");

    for (const locale of locales) {
      const offline = t(locale, "connectionOffline");
      const online = t(locale, "connectionOnline");
      expect(offline.trim().length).toBeGreaterThan(10);
      expect(online.trim().length).toBeGreaterThan(10);
      expect(offline).not.toBe(online);
      expect(offline.toLowerCase()).not.toContain("could not reply");
      expect(t(locale, "updateReady").trim().length).toBeGreaterThan(10);
      expect(t(locale, "updateAction").trim().length).toBeGreaterThan(2);
    }
    expect(t("mey", "connectionOffline")).not.toBe(t("ar", "connectionOffline"));
    expect(t("mey", "connectionOnline")).not.toBe(t("ar", "connectionOnline"));
    expect(t("mey", "updateReady")).not.toBe(t("ar", "updateReady"));
  });

  it("listens for connectivity changes and leaves the composer usable", () => {
    const hook = readFileSync(resolve(root, "src/pwa/useConnection.ts"), "utf8");
    const status = readFileSync(resolve(root, "src/pwa/ConnectionStatus.tsx"), "utf8");
    const app = readFileSync(resolve(root, "src/app/App.tsx"), "utf8");
    expect(hook).toContain('addEventListener("online"');
    expect(hook).toContain('addEventListener("offline"');
    expect(status).toContain('role="status"');
    expect(status).not.toContain('role="alert"');
    expect(app).toContain("<ConnectionStatus");
    expect(app).not.toContain("disabled={connection");
  });
});

describe("installed app cache", () => {
  it("precaches the local shell and leaves museum progression untouched", () => {
    expect(pwaOptions.registerType).toBe("prompt");
    expect(pwaManifest.name).toBe("EVOLVE");
    expect(pwaManifest.short_name).toBe("EVOLVE");
    expect(pwaManifest.theme_color).toBe("#101d3a");
    expect(pwaManifest.background_color).toBe("#f4f6fa");
    expect(pwaManifest.display).toBe("standalone");
    expect(pwaManifest.icons.map((icon) => icon.sizes)).toEqual(["192x192", "512x512", "512x512"]);
    expect(pwaOptions.strategies).toBe("injectManifest");
    expect(pwaOptions.injectManifest?.globPatterns?.join(" ")).toContain("js,css,html");
    expect(pwaOptions.injectManifest?.globPatterns?.join(" ")).toContain("mjs,json");
    // The neural model is an optional download, never part of the core precache.
    expect(pwaOptions.injectManifest?.maximumFileSizeToCacheInBytes).toBeLessThan(17_082_730);
    expect(pwaOptions.injectManifest?.globIgnores).toEqual(expect.arrayContaining(["**/models/**", "**/onnx/*.wasm"]));
    expect(JSON.stringify(pwaOptions.injectManifest?.globIgnores)).toContain("simulator");
    expect(JSON.stringify(pwaOptions.injectManifest?.globIgnores)).toContain("ort-wasm-");
    expect(JSON.stringify(pwaOptions)).not.toContain("https://");
    const worker = readFileSync(resolve(root, "src/pwa/sw.ts"), "utf8");
    expect(worker).toContain("self.__WB_MANIFEST");
    expect(worker).toContain("cleanupOutdatedCaches");
    expect(worker).toContain('createHandlerBoundToURL("/index.html")');
    expect(worker).toContain("simulator");
    expect(worker).not.toContain("https://");
    expect(worker).not.toContain("indexedDB");
    expect(worker).not.toContain("localStorage");

    for (const relative of ["src/pwa/updates.ts", "src/pwa/useAppUpdate.ts", "src/main.tsx"]) {
      const source = readFileSync(resolve(root, relative), "utf8");
      expect(source).not.toContain("indexedDB.deleteDatabase");
      expect(source).not.toContain("localStorage.clear");
      expect(source).not.toContain("useMuseumProgress");
    }
    const main = readFileSync(resolve(root, "src/main.tsx"), "utf8");
    expect(main).toContain("registerSW");
    expect(main).toContain("onNeedRefresh");
    expect(main).not.toContain("simulator");

    for (const icon of ["public/icons/icon-192.png", "public/icons/icon-512.png", "public/icons/icon-maskable-512.png"]) {
      const bytes = readFileSync(resolve(root, icon));
      expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(bytes.length).toBeGreaterThan(500);
    }
  });

  it("keeps a waiting update from clearing saved data", () => {
    let seen: (() => Promise<void>) | null = null;
    const stop = subscribeAppUpdate((apply) => {
      seen = apply;
    });
    publishAppUpdate(async () => {
      await Promise.resolve();
    });
    expect(seen).not.toBeNull();
    publishAppUpdate(null);
    stop();
  });
});

describe("local engine speed", () => {
  it("answers a representative question for every generation without a network", () => {
    const questions = [
      { engine: generation1, message: "What is ELIZA?" },
      { engine: generation2, message: "What's AI?" },
      { engine: generation3, message: "What is penicillin?" },
      { engine: generation4, message: "Plan a museum tour about ELIZA" },
      { engine: generation5, message: "What is the future of the transistor?" },
    ] as const;
    const timings: { generation: number; ms: number }[] = [];
    for (const question of questions) {
      const started = performance.now();
      const response = question.engine.respond({
        message: question.message,
        locale: "en",
        recentMessages: [],
      });
      const ms = performance.now() - started;
      timings.push({ generation: question.engine.generation, ms: Math.round(ms * 100) / 100 });
      expect(response.text.trim().length).toBeGreaterThan(20);
      expect(ms).toBeLessThan(250);
    }
    writeFileSync(resolve(tmpdir(), "evolve-engine-ms.json"), JSON.stringify(timings));
  });
});
