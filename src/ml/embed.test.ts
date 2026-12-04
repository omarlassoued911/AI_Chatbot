import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { openLocalEmbedder } from "./embedClient.ts";

const root = resolve(import.meta.dirname, "../..");

describe("local embedding runtime", () => {
  it("vendors the quantized model, tokenizer, and WASM runtime", () => {
    const modelRoot = resolve(root, "public/models/Xenova/multilingual-e5-small");
    expect(statSync(resolve(modelRoot, "onnx/model_quantized.onnx")).size).toBe(118_308_185);
    expect(statSync(resolve(modelRoot, "tokenizer.json")).size).toBe(17_082_730);
    expect(statSync(resolve(modelRoot, "config.json")).size).toBeGreaterThan(100);
    expect(statSync(resolve(modelRoot, "tokenizer_config.json")).size).toBeGreaterThan(100);
    expect(statSync(resolve(root, "public/onnx/ort-wasm-simd-threaded.asyncify.wasm")).size).toBe(26_861_777);
    expect(statSync(resolve(root, "public/onnx/ort-wasm-simd-threaded.asyncify.mjs")).size).toBeGreaterThan(1_000);
    expect(readFileSync(resolve(modelRoot, "config.json"), "utf8")).toContain('"hidden_size": 384');
  });

  it("disables remote downloads and keeps inference in the worker", () => {
    const runtime = readFileSync(resolve(root, "src/ml/runtime.ts"), "utf8");
    const worker = readFileSync(resolve(root, "src/ml/embed.worker.ts"), "utf8");
    const client = readFileSync(resolve(root, "src/ml/embedClient.ts"), "utf8");
    expect(runtime).toContain("allowRemoteModels = false");
    expect(runtime).toContain("allowLocalModels = true");
    expect(runtime).toContain('device: "wasm"');
    expect(runtime).toContain('dtype: "q8"');
    expect(runtime).toContain("local_files_only: true");
    expect(runtime).not.toContain("huggingface.co");
    expect(worker).toContain("configureLocalEmbedder()");
    expect(client).toContain('new Worker(new URL("./embed.worker.ts", import.meta.url)');
    expect(readFileSync(resolve(root, "src/features/chat/useConversation.ts"), "utf8")).toContain("ml/retrieve.ts");
    expect(readFileSync(resolve(root, "src/app/App.tsx"), "utf8")).not.toContain("ml/");
    for (const relative of [
      "src/engines/generation1.ts",
      "src/engines/generation2.ts",
      "src/quizzes/validate.ts",
      "src/integration/protocol.ts",
      "src/integration/useMuseumProgress.ts",
      "src/storage/conversationDb.ts",
    ]) {
      expect(readFileSync(resolve(root, relative), "utf8")).not.toContain("ml/");
    }
  });

  it("reports failure instead of throwing when a worker cannot start", async () => {
    expect(typeof Worker).toBe("undefined");
    const embedder = openLocalEmbedder();
    const result = await embedder.embed("query: What is ELIZA?");
    embedder.close();
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("Web Workers are unavailable");
  });
});
