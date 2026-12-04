import { env, pipeline, type FeatureExtractionPipeline, type Tensor } from "@huggingface/transformers";
import { AI_PACK_CACHE, isAiPackPath } from "./aiPackManifest.ts";

/** Quantized ONNX export published for Transformers.js. Served from /models. */
export const LOCAL_EMBEDDING_MODEL = "Xenova/multilingual-e5-small";

const remoteHost = /(?:^|\/\/)(?:[^/]*\.)?(?:huggingface\.co|hf\.co|jsdelivr\.net|unpkg\.com)(?::\d+)?(?:\/|$)/i;

let configured = false;
let extractorPromise: Promise<FeatureExtractionPipeline> | null = null;
let loadMs = 0;

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

/**
 * Model and WASM files come only from the offline AI pack cache, which the visitor fills on
 * request. A missing file is a 404 here, never a silent 155 MB download during a chat.
 */
async function fromAiPack(pathname: string): Promise<Response> {
  if (typeof caches === "undefined") throw new Error("Offline AI pack storage is unavailable in this browser.");
  const cache = await caches.open(AI_PACK_CACHE);
  const stored = await cache.match(pathname, { ignoreSearch: true, ignoreVary: true });
  return stored ?? new Response(null, { status: 404, statusText: "Not in the offline AI pack" });
}

/** Point Transformers.js at the vendored files and refuse every remote model host. */
export function configureLocalEmbedder(): void {
  if (configured) return;
  configured = true;

  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = "/models";
  env.useBrowserCache = false;
  env.useFSCache = false;
  env.useWasmCache = false;

  const nativeFetch = globalThis.fetch.bind(globalThis);
  const guardedFetch: typeof fetch = async (input, init) => {
    const url = requestUrl(input);
    if (remoteHost.test(url)) throw new Error(`Blocked remote model request: ${url}`);
    const target = new URL(url, location.href);
    if (target.origin === location.origin && isAiPackPath(target.pathname)) return fromAiPack(target.pathname);
    return nativeFetch(input, init);
  };
  globalThis.fetch = guardedFetch;
  env.fetch = guardedFetch;

  const wasm = env.backends.onnx.wasm;
  if (!wasm) throw new Error("The WASM backend is not available in this worker.");
  wasm.numThreads = 1;
  wasm.wasmPaths = {
    mjs: new URL("/onnx/ort-wasm-simd-threaded.asyncify.mjs", location.origin).href,
    wasm: new URL("/onnx/ort-wasm-simd-threaded.asyncify.wasm", location.origin).href,
  };
}

function readEmbedding(output: Tensor): number[] {
  const values = Array.from(output.data as ArrayLike<number>);
  if (output.dims.length === 2 && output.dims[0] === 1) return values;
  if (output.dims.length === 1) return values;
  throw new Error(`Unexpected embedding shape: ${output.dims.join("x")}`);
}

function readHeap(): number | null {
  const memory = (performance as Performance & { memory?: { usedJSHeapSize?: number } }).memory;
  return typeof memory?.usedJSHeapSize === "number" ? memory.usedJSHeapSize : null;
}

function loadExtractor(): Promise<FeatureExtractionPipeline> {
  configureLocalEmbedder();
  if (!extractorPromise) {
    const started = performance.now();
    extractorPromise = pipeline("feature-extraction", LOCAL_EMBEDDING_MODEL, {
      dtype: "q8",
      device: "wasm",
      local_files_only: true,
    })
      .then((extractor) => {
        loadMs = performance.now() - started;
        return extractor;
      })
      .catch((error: unknown) => {
        extractorPromise = null;
        throw error;
      });
  }
  return extractorPromise;
}

export async function embedQuery(text: string): Promise<{
  embedding: number[];
  dimensions: number;
  loadMs: number;
  inferenceMs: number;
  heapBytes: number | null;
  crossOriginIsolated: boolean;
  workerScope: string;
}> {
  const extractor = await loadExtractor();
  const started = performance.now();
  const output = await extractor._call(text, { pooling: "mean", normalize: true });
  return {
    embedding: readEmbedding(output),
    dimensions: output.dims.at(-1) ?? 0,
    loadMs,
    inferenceMs: performance.now() - started,
    heapBytes: readHeap(),
    crossOriginIsolated: globalThis.crossOriginIsolated,
    workerScope: globalThis.constructor?.name ?? "unknown",
  };
}
