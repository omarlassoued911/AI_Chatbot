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

/** Above the 118,308,185-byte quantized ONNX file. The unused hashed WASM copy stays out of the cache. */
export const PRECACHE_FILE_LIMIT_BYTES = 140 * 1024 * 1024;

export const pwaOptions: Partial<VitePWAOptions> = {
  registerType: "prompt",
  injectRegister: false,
  strategies: "injectManifest",
  srcDir: "src/pwa",
  filename: "sw.ts",
  manifest: pwaManifest,
  injectManifest: {
    globPatterns: ["**/*.{js,css,html,svg,png,ico,webmanifest,onnx,wasm,mjs,json}"],
    globIgnores: ["**/simulator.html", "**/simulator-*.js", "**/assets/ort-wasm-*"],
    maximumFileSizeToCacheInBytes: PRECACHE_FILE_LIMIT_BYTES,
    injectionPoint: "self.__WB_MANIFEST",
  },
  devOptions: {
    enabled: false,
  },
};
