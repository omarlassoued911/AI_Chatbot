/**
 * The optional "offline AI pack": the files the local embedding model needs that are too large
 * for the service-worker precache. The visitor downloads them on request; the core app (rules,
 * templates, keyword retrieval, passages.json) works without them.
 *
 * Sizes are exact byte counts of the vendored files. A download is accepted only if every file
 * matches, so a truncated transfer or a proxy error page is never stored as the model.
 */
export const AI_PACK_CACHE = "evolve-ai-pack-v1";
/** Written last, after every file is stored and verified. No marker means "not installed". */
export const AI_PACK_MARKER = "/__evolve/ai-pack-complete";

/**
 * Large files are published as 20 MiB pieces (`<path>.part0`, `.part1`, …) so EVOLVE fits free
 * static hosts with a per-file cap (Cloudflare Pages: 25 MiB). The installer joins the pieces back
 * into one cached file under the original path, so the model runtime never sees the split.
 * The build writes the pieces (vite.config.ts); the dev server slices them on the fly.
 */
export const AI_PACK_PART_BYTES = 20 * 1024 * 1024;

export interface AiPackFile {
  path: string;
  bytes: number;
  contentType: string;
  /** Published in AI_PACK_PART_BYTES pieces instead of one file. */
  split?: boolean;
}

export const AI_PACK_FILES: readonly AiPackFile[] = [
  { path: "/models/Xenova/multilingual-e5-small/config.json", bytes: 658, contentType: "application/json" },
  { path: "/models/Xenova/multilingual-e5-small/tokenizer_config.json", bytes: 443, contentType: "application/json" },
  { path: "/models/Xenova/multilingual-e5-small/tokenizer.json", bytes: 17_082_730, contentType: "application/json" },
  {
    path: "/models/Xenova/multilingual-e5-small/onnx/model_quantized.onnx",
    bytes: 118_308_185,
    contentType: "application/octet-stream",
    split: true,
  },
  { path: "/onnx/ort-wasm-simd-threaded.asyncify.wasm", bytes: 26_861_777, contentType: "application/wasm", split: true },
];

/** The URLs to download for one pack file, in order. */
export function aiPackPartUrls(file: AiPackFile): string[] {
  if (!file.split) return [file.path];
  const count = Math.ceil(file.bytes / AI_PACK_PART_BYTES);
  return Array.from({ length: count }, (_, index) => `${file.path}.part${index}`);
}

export const AI_PACK_TOTAL_BYTES = AI_PACK_FILES.reduce((sum, file) => sum + file.bytes, 0);

/** Whether a same-origin path belongs to the pack (or to the model folder in general). */
export function isAiPackPath(pathname: string): boolean {
  return pathname.startsWith("/models/") || AI_PACK_FILES.some((file) => file.path === pathname);
}

export function formatMegabytes(bytes: number): string {
  return String(Math.round(bytes / 1_000_000));
}
