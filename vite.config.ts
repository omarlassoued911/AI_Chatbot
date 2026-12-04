import { createReadStream, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";
import { AI_PACK_FILES, AI_PACK_PART_BYTES, aiPackPartUrls } from "./src/ml/aiPackManifest.ts";
import { pwaOptions } from "./src/pwa/options.ts";

const publicDir = fileURLToPath(new URL("./public", import.meta.url));

/**
 * Publish the large offline-AI-pack files as 20 MiB pieces so every file in dist/ fits free static
 * hosts with a per-file cap. The dev server serves the same piece URLs by slicing public/ files.
 */
function aiPackParts(): Plugin {
  return {
    name: "evolve-ai-pack-parts",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const match = /^(.*)\.part(\d+)$/.exec((request.url ?? "").split("?")[0] ?? "");
        const file = match ? AI_PACK_FILES.find((item) => item.split && item.path === match[1]) : undefined;
        if (!match || !file) return next();
        const start = Number(match[2]) * AI_PACK_PART_BYTES;
        if (start >= file.bytes) {
          response.statusCode = 404;
          response.end();
          return;
        }
        response.setHeader("content-type", "application/octet-stream");
        createReadStream(join(publicDir, file.path), { start, end: Math.min(file.bytes, start + AI_PACK_PART_BYTES) - 1 }).pipe(response);
      });
    },
    writeBundle(options) {
      const outDir = options.dir;
      if (!outDir) return;
      for (const file of AI_PACK_FILES.filter((item) => item.split)) {
        const whole = join(outDir, file.path);
        if (!existsSync(whole)) continue;
        const bytes = readFileSync(whole);
        aiPackPartUrls(file).forEach((url, index) => {
          writeFileSync(join(outDir, url), bytes.subarray(index * AI_PACK_PART_BYTES, (index + 1) * AI_PACK_PART_BYTES));
        });
        rmSync(whole);
      }
      // Vite also emits a hashed copy of the ONNX Runtime WASM (26.9 MB). The worker loads the
      // pack copy through wasmPaths, so this duplicate is never requested.
      const assets = join(outDir, "assets");
      if (existsSync(assets)) {
        for (const name of readdirSync(assets)) {
          if (/^ort-wasm-.*\.wasm$/.test(name)) rmSync(join(assets, name));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), VitePWA(pwaOptions), aiPackParts()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
      },
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
