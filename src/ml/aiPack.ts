import { AI_PACK_CACHE, AI_PACK_FILES, AI_PACK_MARKER, AI_PACK_TOTAL_BYTES, aiPackPartUrls } from "./aiPackManifest.ts";

export type AiPackStatus = "unsupported" | "missing" | "installed";
export type AiPackError = "unsupported" | "offline" | "storage" | "network" | "integrity" | "aborted";
export type AiPackInstallResult = { ok: true } | { ok: false; error: AiPackError };

/** Injection points so the installer can be tested in Node without a browser. */
export interface AiPackEnvironment {
  caches?: CacheStorage;
  fetch?: typeof fetch;
  online?: boolean;
  /** Free bytes the browser reports, or null when it cannot tell. */
  freeBytes?: () => Promise<number | null>;
}

function cacheStorage(environment: AiPackEnvironment): CacheStorage | undefined {
  if (environment.caches) return environment.caches;
  return typeof caches === "undefined" ? undefined : caches;
}

export function aiPackSupported(environment: AiPackEnvironment = {}): boolean {
  if (!cacheStorage(environment)) return false;
  if (environment.caches) return true;
  return typeof Worker !== "undefined" && typeof WebAssembly !== "undefined" && typeof TransformStream !== "undefined";
}

/** Installed means: the completion marker and every file are in the pack cache. */
export async function getAiPackStatus(environment: AiPackEnvironment = {}): Promise<AiPackStatus> {
  const storage = cacheStorage(environment);
  if (!storage || !aiPackSupported(environment)) return "unsupported";
  try {
    if (!(await storage.has(AI_PACK_CACHE))) return "missing";
    const cache = await storage.open(AI_PACK_CACHE);
    if (!(await cache.match(AI_PACK_MARKER))) return "missing";
    for (const file of AI_PACK_FILES) {
      if (!(await cache.match(file.path))) return "missing";
    }
    return "installed";
  } catch {
    // Storage can be blocked, for example in a partitioned third-party iframe.
    return "unsupported";
  }
}

async function browserFreeBytes(): Promise<number | null> {
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) return null;
  try {
    const { quota, usage } = await navigator.storage.estimate();
    if (typeof quota !== "number" || typeof usage !== "number") return null;
    return quota - usage;
  } catch {
    return null;
  }
}

function classify(error: unknown, signal?: AbortSignal): AiPackError {
  if (signal?.aborted) return "aborted";
  if (error instanceof DOMException) {
    if (error.name === "AbortError") return "aborted";
    if (error.name === "QuotaExceededError") return "storage";
  }
  if (error instanceof PackError) return error.reason;
  return "network";
}

class PackError extends Error {
  readonly reason: AiPackError;
  constructor(reason: AiPackError) {
    super(reason);
    this.reason = reason;
  }
}

/**
 * Download the pack into its own cache. Every file must arrive with its exact size; the marker
 * is written last. On any failure the whole pack cache is deleted, so a partial download can
 * never be mistaken for an installed model.
 */
export async function installAiPack(
  options: {
    onProgress?: (loadedBytes: number, totalBytes: number) => void;
    signal?: AbortSignal;
  } & AiPackEnvironment = {},
): Promise<AiPackInstallResult> {
  const storage = cacheStorage(options);
  if (!storage || !aiPackSupported(options)) return { ok: false, error: "unsupported" };
  const online = options.online ?? (typeof navigator === "undefined" ? true : navigator.onLine);
  if (!online) return { ok: false, error: "offline" };

  const free = await (options.freeBytes ?? browserFreeBytes)();
  if (free !== null && free < AI_PACK_TOTAL_BYTES * 1.1) return { ok: false, error: "storage" };

  if (!options.caches && typeof navigator !== "undefined" && navigator.storage?.persist) {
    // Ask the browser not to evict the pack under storage pressure. Refusal is fine.
    void navigator.storage.persist().catch(() => false);
  }

  const request = options.fetch ?? fetch;
  let loaded = 0;
  let reported = -1;
  const report = (force = false) => {
    const step = Math.floor((loaded / AI_PACK_TOTAL_BYTES) * 200);
    if (!force && step === reported) return;
    reported = step;
    options.onProgress?.(loaded, AI_PACK_TOTAL_BYTES);
  };

  try {
    await storage.delete(AI_PACK_CACHE);
    const cache = await storage.open(AI_PACK_CACHE);
    report(true);
    for (const file of AI_PACK_FILES) {
      const urls = aiPackPartUrls(file);
      let failure: AiPackError | null = null;
      const open = async (url: string) => {
        const response = await request(url, { signal: options.signal, cache: "no-cache" });
        if (!response.ok || !response.body) {
          failure = "network";
          throw new PackError("network");
        }
        return response.body.getReader();
      };
      // Pieces are fetched one after another and streamed into a single cache entry.
      let reader: ReadableStreamDefaultReader<Uint8Array> | null = await open(urls[0] ?? file.path);
      let next = 1;
      const joined = new ReadableStream<Uint8Array>({
        async pull(controller) {
          while (reader) {
            const { done, value } = await reader.read();
            if (!done) {
              controller.enqueue(value);
              return;
            }
            reader = next < urls.length ? await open(urls[next++] ?? "") : null;
          }
          controller.close();
        },
        cancel(reason) {
          return reader?.cancel(reason);
        },
      });
      let received = 0;
      const counter = new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          received += chunk.byteLength;
          loaded += chunk.byteLength;
          report();
          controller.enqueue(chunk);
        },
      });
      await cache.put(
        file.path,
        new Response(joined.pipeThrough(counter), {
          headers: { "content-type": file.contentType, "x-evolve-bytes": String(file.bytes) },
        }),
      ).catch((error: unknown) => {
        throw failure ? new PackError(failure) : error;
      });
      // A hosting fallback page or a cut connection arrives with the wrong length.
      if (received !== file.bytes) throw new PackError("integrity");
    }
    await cache.put(AI_PACK_MARKER, new Response(new Date().toISOString()));
    report(true);
    return { ok: true };
  } catch (error) {
    const reason = classify(error, options.signal);
    try {
      await storage.delete(AI_PACK_CACHE);
    } catch {
      // Nothing more can be done; the missing marker still keeps the pack "not installed".
    }
    return { ok: false, error: reason };
  }
}

export async function removeAiPack(environment: AiPackEnvironment = {}): Promise<boolean> {
  const storage = cacheStorage(environment);
  if (!storage) return false;
  try {
    return await storage.delete(AI_PACK_CACHE);
  } catch {
    return false;
  }
}
