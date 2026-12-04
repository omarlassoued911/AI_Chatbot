import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getAiPackStatus, installAiPack, removeAiPack } from "./aiPack.ts";
import {
  AI_PACK_CACHE,
  AI_PACK_FILES,
  AI_PACK_MARKER,
  AI_PACK_PART_BYTES,
  AI_PACK_TOTAL_BYTES,
  aiPackPartUrls,
} from "./aiPackManifest.ts";

const root = resolve(import.meta.dirname, "../..");

/** Minimal in-memory Cache Storage: enough for the installer's put/match/has/delete. */
function fakeCaches() {
  const stores = new Map<string, Map<string, { body: ArrayBuffer; headers: Headers }>>();
  const storage = {
    async has(name: string) {
      return stores.has(name);
    },
    async delete(name: string) {
      return stores.delete(name);
    },
    async open(name: string) {
      let store = stores.get(name);
      if (!store) {
        store = new Map();
        stores.set(name, store);
      }
      const current = store;
      return {
        async put(key: string, response: Response) {
          const body = await response.arrayBuffer();
          current.set(key, { body, headers: response.headers });
        },
        async match(key: string) {
          const hit = current.get(key);
          return hit ? new Response(hit.body.slice(0), { headers: hit.headers }) : undefined;
        },
      };
    },
  };
  return { storage: storage as unknown as CacheStorage, stores };
}

/** Serves each pack file with its manifest size, in small chunks; `override` can corrupt one. */
function fakeFetch(override: (path: string) => Response | null = () => null) {
  const requested: string[] = [];
  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = String(input);
    requested.push(path);
    if (init?.signal?.aborted) throw new DOMException("aborted", "AbortError");
    const replaced = override(path);
    if (replaced) return replaced;
    const file = AI_PACK_FILES.find((item) => aiPackPartUrls(item).includes(path));
    if (!file) return new Response("missing", { status: 404 });
    const part = aiPackPartUrls(file).indexOf(path);
    const size = file.split ? Math.min(AI_PACK_PART_BYTES, file.bytes - part * AI_PACK_PART_BYTES) : file.bytes;
    const chunk = 1 << 20;
    let sent = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (init?.signal?.aborted) {
          controller.error(new DOMException("aborted", "AbortError"));
          return;
        }
        const next = Math.min(chunk, size - sent);
        if (next <= 0) {
          controller.close();
          return;
        }
        sent += next;
        controller.enqueue(new Uint8Array(next));
      },
    });
    return new Response(body, { status: 200 });
  }) as typeof fetch;
  return { fetcher, requested };
}

const plenty = async () => 10 * AI_PACK_TOTAL_BYTES;

describe("offline AI pack", () => {
  it("lists the exact vendored files and splits the large ones into host-friendly pieces", () => {
    const onnx = AI_PACK_FILES.find((file) => file.path.endsWith(".onnx"))!;
    expect(aiPackPartUrls(onnx)).toHaveLength(6);
    for (const file of AI_PACK_FILES) {
      const largestPiece = file.split ? AI_PACK_PART_BYTES : file.bytes;
      expect(largestPiece).toBeLessThan(25 * 1024 * 1024);
    }
    expect(AI_PACK_TOTAL_BYTES).toBe(658 + 443 + 17_082_730 + 118_308_185 + 26_861_777);
    expect(AI_PACK_FILES.map((file) => file.path)).toContain("/models/Xenova/multilingual-e5-small/tokenizer.json");
  });

  it("downloads every file, verifies sizes, writes the marker last, and reports progress", async () => {
    const { storage, stores } = fakeCaches();
    const { fetcher, requested } = fakeFetch();
    expect(await getAiPackStatus({ caches: storage })).toBe("missing");
    const progress: number[] = [];
    const result = await installAiPack({
      caches: storage,
      fetch: fetcher,
      online: true,
      freeBytes: plenty,
      onProgress: (loaded) => progress.push(loaded),
    });
    expect(result).toEqual({ ok: true });
    expect(requested).toEqual(AI_PACK_FILES.flatMap(aiPackPartUrls));
    expect(requested).toContain("/models/Xenova/multilingual-e5-small/onnx/model_quantized.onnx.part5");
    expect([...(stores.get(AI_PACK_CACHE)?.keys() ?? [])].at(-1)).toBe(AI_PACK_MARKER);
    expect(progress.at(-1)).toBe(AI_PACK_TOTAL_BYTES);
    expect(progress.length).toBeLessThan(260);
    expect(await getAiPackStatus({ caches: storage })).toBe("installed");

    expect(await removeAiPack({ caches: storage })).toBe(true);
    expect(await getAiPackStatus({ caches: storage })).toBe("missing");
  }, 60_000);

  it("rejects a truncated file or an HTML fallback page and leaves nothing behind", async () => {
    for (const bad of [
      () => new Response(new Uint8Array(1000)),
      () => new Response("<!doctype html><title>EVOLVE</title>", { headers: { "content-type": "text/html" } }),
      () => new Response("Server error", { status: 500 }),
    ]) {
      const { storage, stores } = fakeCaches();
      const { fetcher } = fakeFetch((path) => (path.endsWith("tokenizer.json") ? bad() : null));
      const { fetcher: badPiece } = fakeFetch((path) => (path.endsWith(".onnx.part3") ? bad() : null));
      const pieceResult = await installAiPack({ caches: storage, fetch: badPiece, online: true, freeBytes: plenty });
      expect(pieceResult.ok).toBe(false);
      expect(stores.has(AI_PACK_CACHE)).toBe(false);
      const result = await installAiPack({ caches: storage, fetch: fetcher, online: true, freeBytes: plenty });
      expect(result.ok).toBe(false);
      expect(stores.has(AI_PACK_CACHE)).toBe(false);
      expect(await getAiPackStatus({ caches: storage })).toBe("missing");
    }
  });

  it("refuses to start offline or without storage space, and handles cancel", async () => {
    const { storage, stores } = fakeCaches();
    const { fetcher, requested } = fakeFetch();
    expect(await installAiPack({ caches: storage, fetch: fetcher, online: false, freeBytes: plenty })).toEqual({
      ok: false,
      error: "offline",
    });
    expect(
      await installAiPack({ caches: storage, fetch: fetcher, online: true, freeBytes: async () => 50_000_000 }),
    ).toEqual({ ok: false, error: "storage" });
    expect(requested).toEqual([]);

    const controller = new AbortController();
    controller.abort();
    expect(
      await installAiPack({ caches: storage, fetch: fetcher, online: true, freeBytes: plenty, signal: controller.signal }),
    ).toEqual({ ok: false, error: "aborted" });
    expect(stores.has(AI_PACK_CACHE)).toBe(false);
  });

  it("is unsupported without Cache Storage, and the worker never downloads model files itself", async () => {
    expect(await getAiPackStatus()).toBe("unsupported");
    expect(await installAiPack({ online: true })).toEqual({ ok: false, error: "unsupported" });

    const runtime = readFileSync(resolve(root, "src/ml/runtime.ts"), "utf8");
    expect(runtime).toContain("isAiPackPath(target.pathname)) return fromAiPack");
    expect(runtime).toContain("caches.open(AI_PACK_CACHE)");
    const retrieve = readFileSync(resolve(root, "src/ml/retrieve.ts"), "utf8");
    expect(retrieve).toContain('if (!enabled || state === "failed" || state === "off") return [];');
  });
});
