#!/usr/bin/env node
/**
 * Regenerate the neural retrieval data from the knowledge base, fully offline.
 *
 *   npm run embeddings          rewrite public/retrieval/passages.json and src/ml/calibration.json
 *   npm run embeddings:check    recompute and compare, write nothing (exit 1 on drift)
 *
 * It uses the same vendored model the browser uses (public/models/Xenova/multilingual-e5-small,
 * quantized q8), the same text builders (src/ml/passageText.ts: "passage: " / "query: " prefixes),
 * mean pooling and L2 normalisation. Remote model downloads are disabled.
 *
 * Runtime parity matters. The int8 model gives slightly different numbers on onnxruntime-node (CPU)
 * than on onnxruntime-web (WASM): enough to flip a borderline calibration case. So this script injects
 * onnxruntime-web, whose WASM binary is byte-identical to public/onnx, and runs the browser's kernels.
 * Transformers.js (pure JavaScript) tokenizes exactly as in the browser; the ONNX session then runs on
 * onnxruntime-web, followed by the same mean pooling over the attention mask and L2 normalisation.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as ort from "onnxruntime-web";
import { runnerImport } from "vite";

const MODEL = "Xenova/multilingual-e5-small";
const DIMENSIONS = 384;
const DECIMALS = 6;
/** Same runtime and rounding as the committed files: only float noise below the 6th decimal. */
const CHECK_TOLERANCE = 2e-5;

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const passagesPath = resolve(root, "public/retrieval/passages.json");
const calibrationPath = resolve(root, "src/ml/calibration.json");
const check = process.argv.includes("--check");

const vendoredWasm = resolve(root, "public/onnx/ort-wasm-simd-threaded.asyncify.wasm");
const packageWasm = fileURLToPath(new URL("../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.wasm", import.meta.url));
if (!readFileSync(vendoredWasm).equals(readFileSync(packageWasm))) {
  throw new Error("node_modules/onnxruntime-web does not match public/onnx. Results would not match the browser.");
}
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = {
  mjs: pathToFileURL(resolve(root, "public/onnx/ort-wasm-simd-threaded.asyncify.mjs")).href,
  wasm: pathToFileURL(vendoredWasm).href,
};
const { env, AutoTokenizer } = await import("@huggingface/transformers");

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = `${resolve(root, "public/models").replaceAll("\\", "/")}/`;

// Load the app's own TypeScript modules through Vite so the passage text is exactly what ships.
const viteConfig = { configFile: false, logLevel: "error", root };
const { module: passageModule } = await runnerImport("/src/ml/passageText.ts", viteConfig);
const { module: casesModule } = await runnerImport("/src/ml/retrievalCases.ts", viteConfig);
const passages = passageModule.allPassages();
const cases = casesModule.retrievalCases;

const tokenizer = await AutoTokenizer.from_pretrained(MODEL, { local_files_only: true });
const modelBytes = readFileSync(resolve(root, "public/models", MODEL, "onnx/model_quantized.onnx"));
const session = await ort.InferenceSession.create(modelBytes, { executionProviders: ["wasm"] });

function int64Tensor(values, length) {
  return new ort.Tensor("int64", BigInt64Array.from(values, (value) => BigInt(value)), [1, length]);
}

async function embed(text) {
  const encoded = tokenizer(text);
  const ids = Array.from(encoded.input_ids.data, Number);
  const mask = Array.from(encoded.attention_mask.data, Number);
  const feeds = {};
  for (const name of session.inputNames) {
    if (name === "input_ids") feeds[name] = int64Tensor(ids, ids.length);
    else if (name === "attention_mask") feeds[name] = int64Tensor(mask, ids.length);
    else if (name === "token_type_ids") feeds[name] = int64Tensor(new Array(ids.length).fill(0), ids.length);
    else throw new Error(`Unexpected model input: ${name}`);
  }
  const outputs = await session.run(feeds);
  const hidden = outputs.last_hidden_state ?? outputs[session.outputNames[0]];
  const [, tokens, width] = hidden.dims;
  const pooled = new Float32Array(width);
  let count = 0;
  for (let token = 0; token < tokens; token += 1) {
    if (mask[token] === 0) continue;
    count += 1;
    for (let dim = 0; dim < width; dim += 1) pooled[dim] += hidden.data[token * width + dim];
  }
  for (let dim = 0; dim < width; dim += 1) pooled[dim] /= count;
  const norm = Math.sqrt(pooled.reduce((sum, value) => sum + value * value, 0));
  const vector = Array.from(pooled, (value) => Number((value / norm).toFixed(DECIMALS)));
  if (vector.length !== DIMENSIONS) throw new Error(`Expected ${DIMENSIONS} dimensions, got ${vector.length}: ${text}`);
  if (vector.some((value) => !Number.isFinite(value))) throw new Error(`Non-finite embedding for: ${text}`);
  return vector;
}

const catalog = { model: MODEL, dimensions: DIMENSIONS, entries: [] };
for (const passage of passages) {
  if (!passage.text.startsWith("passage: ")) throw new Error(`Missing passage prefix: ${passage.id}`);
  catalog.entries.push({ id: passage.id, passage: passage.text, vector: await embed(passage.text) });
}

const calibration = [];
for (const item of cases) {
  calibration.push({ text: item.text, vector: await embed(passageModule.queryText(item.text)) });
}

function maxDifference(left, right) {
  let max = 0;
  for (let index = 0; index < left.length; index += 1) max = Math.max(max, Math.abs(left[index] - right[index]));
  return max;
}

if (check) {
  const storedCatalog = JSON.parse(readFileSync(passagesPath, "utf8"));
  const storedCalibration = JSON.parse(readFileSync(calibrationPath, "utf8"));
  const problems = [];
  if (storedCatalog.entries.length !== catalog.entries.length) problems.push("passage count differs");
  catalog.entries.forEach((entry, index) => {
    const stored = storedCatalog.entries[index];
    if (!stored || stored.id !== entry.id || stored.passage !== entry.passage) {
      problems.push(`passage text changed: ${entry.id}`);
      return;
    }
    const diff = maxDifference(stored.vector, entry.vector);
    if (diff > CHECK_TOLERANCE) problems.push(`vector drift ${diff.toFixed(5)}: ${entry.id}`);
  });
  if (storedCalibration.length !== calibration.length) problems.push("calibration count differs");
  calibration.forEach((item, index) => {
    const stored = storedCalibration[index];
    if (!stored || stored.text !== item.text) {
      problems.push(`calibration text changed: ${item.text}`);
      return;
    }
    const diff = maxDifference(stored.vector, item.vector);
    if (diff > CHECK_TOLERANCE) problems.push(`calibration drift ${diff.toFixed(5)}: ${item.text}`);
  });
  const worst = Math.max(
    ...catalog.entries.map((entry, index) => maxDifference(storedCatalog.entries[index]?.vector ?? entry.vector, entry.vector)),
  );
  console.log(`Checked ${catalog.entries.length} passages and ${calibration.length} calibration queries.`);
  console.log(`Largest passage coordinate difference: ${worst.toExponential(2)} (tolerance ${CHECK_TOLERANCE}).`);
  if (problems.length > 0) {
    console.error(`Out of date. Run "npm run embeddings".\n- ${problems.join("\n- ")}`);
    process.exit(1);
  }
  console.log("passages.json and calibration.json match the knowledge base.");
} else {
  writeFileSync(passagesPath, JSON.stringify(catalog));
  writeFileSync(calibrationPath, JSON.stringify(calibration));
  console.log(`Wrote ${catalog.entries.length} passages to public/retrieval/passages.json`);
  console.log(`Wrote ${calibration.length} calibration queries to src/ml/calibration.json`);
  console.log('Now run "npm test": src/ml/rank.test.ts re-checks precision on the calibration set.');
}
