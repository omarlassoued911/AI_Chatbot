import type { ManifestOptions, VitePWAOptions } from "vite-plugin-pwa";

const navy = "#101d3a";
const cloud = "#f4f6fa";

export const pwaManifest = {
  name: "EVOLVE",
  short_name: "EVOLVE",
  description: "An offline journey through artificial intelligence from 2006 to 2046.",
  start_url: "/",
  scope: "/",
  display: "standalone",
  lang: "en",
  theme_color: navy,
  background_color: cloud,
  icons: [
    { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
} satisfies Partial<ManifestOptions>;

/**
 * The core offline app (shell, engines, knowledge, quizzes, passages.json) is small. The ~155 MB
 * neural model, tokenizer and WASM runtime are NOT precached: they form the optional offline AI
 * pack in src/ml/aiPack.ts. This limit also stops any large asset from slipping into the precache.
 */
export const PRECACHE_FILE_LIMIT_BYTES = 3 * 1024 * 1024;

/** Paths left to the offline AI pack (and the unused hashed WASM copy Vite emits). */
export const AI_PACK_GLOB_IGNORES = ["**/models/**", "**/onnx/*.wasm", "**/assets/ort-wasm-*"];

export const pwaOptions: Partial<VitePWAOptions> = {
  registerType: "prompt",
  injectRegister: false,
  strategies: "injectManifest",
  srcDir: "src/pwa",
  filename: "sw.ts",
  manifest: pwaManifest,
  injectManifest: {
    globPatterns: ["**/*.{js,css,html,svg,png,ico,webmanifest,onnx,wasm,mjs,json}"],
    globIgnores: ["**/simulator.html", "**/simulator-*.js", ...AI_PACK_GLOB_IGNORES],
    maximumFileSizeToCacheInBytes: PRECACHE_FILE_LIMIT_BYTES,
    injectionPoint: "self.__WB_MANIFEST",
  },
  devOptions: {
    enabled: false,
  },
};
