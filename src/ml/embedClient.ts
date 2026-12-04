import type { EmbedFailure, EmbedRequest, EmbedResponse, EmbedSuccess } from "./protocol.ts";

const EMBED_TIMEOUT_MS = 180_000;

export type EmbedResult = Omit<EmbedSuccess, "id"> | Omit<EmbedFailure, "id">;

export interface LocalEmbedder {
  embed(text: string): Promise<EmbedResult>;
  close(): void;
}

function unavailable(error: string): LocalEmbedder {
  return {
    embed: () => Promise.resolve({ ok: false, error }),
    close() {},
  };
}

/** Open the local embedder in a worker. Failure stays inside the returned result. */
export function openLocalEmbedder(): LocalEmbedder {
  if (typeof Worker === "undefined") return unavailable("Web Workers are unavailable.");

  let worker: Worker;
  try {
    worker = new Worker(new URL("./embed.worker.ts", import.meta.url), { type: "module" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start the local embedder.";
    return unavailable(message);
  }

  let nextId = 1;
  const pending = new Map<number, (response: EmbedResponse) => void>();

  const failPending = (error: string) => {
    for (const [id, resolve] of pending) {
      pending.delete(id);
      resolve({ id, ok: false, error });
    }
  };

  worker.onmessage = (event: MessageEvent<EmbedResponse>) => {
    const response = event.data;
    const resolve = pending.get(response.id);
    if (!resolve) return;
    pending.delete(response.id);
    resolve(response);
  };
  worker.onerror = (event) => {
    failPending(event.message || "The local embedder failed.");
  };

  return {
    embed(text) {
      const id = nextId;
      nextId += 1;
      const request: EmbedRequest = { id, text };
      return new Promise((resolve) => {
        const timer = setTimeout(() => {
          if (!pending.has(id)) return;
          pending.delete(id);
          resolve({ ok: false, error: "The local embedder timed out." });
        }, EMBED_TIMEOUT_MS);
        pending.set(id, (response) => {
          clearTimeout(timer);
          if (response.ok) {
            resolve({
              ok: true,
              embedding: response.embedding,
              dimensions: response.dimensions,
              loadMs: response.loadMs,
              inferenceMs: response.inferenceMs,
              heapBytes: response.heapBytes,
              crossOriginIsolated: response.crossOriginIsolated,
              workerScope: response.workerScope,
            });
            return;
          }
          resolve({ ok: false, error: response.error });
        });
        try {
          worker.postMessage(request);
        } catch (error) {
          clearTimeout(timer);
          pending.delete(id);
          resolve({
            ok: false,
            error: error instanceof Error ? error.message : "Could not reach the local embedder.",
          });
        }
      });
    },
    close() {
      failPending("The local embedder was closed.");
      worker.terminate();
    },
  };
}
