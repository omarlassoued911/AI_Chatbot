/**
 * Browser check: builds a test copy of EVOLVE, opens it in real headless Chrome (or Edge), and checks
 * the demo paths end to end: service worker, AI pack download, neural label, offline reload, saved
 * conversation and sections, languages/RTL, mobile width, and museum origin security.
 *
 *   npm run check:browser
 *
 * It uses ports 4173, 4174 and 9333, a temporary browser profile, and a temporary build folder.
 * Your dist/ folder and your normal browser profile are not touched. Set CHROME_PATH to use another
 * Chromium browser. The museum parent page is a test stand-in using the placeholder game ids.
 */
import { execFileSync, spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

const project = resolve(import.meta.dirname, "../..");
const work = resolve(tmpdir(), "evolve-browser-check");
const dist = resolve(work, "dist");
const profile = resolve(work, "profile");
const shots = resolve(work, "screenshots");
rmSync(work, { recursive: true, force: true });
mkdirSync(shots, { recursive: true });

const browserPath = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((candidate) => candidate && existsSync(candidate));
if (!browserPath) {
  console.error("No Chrome or Edge found. Set CHROME_PATH to a Chromium-based browser.");
  process.exit(1);
}

console.log("Building a test copy (trusted museum origin http://127.0.0.1:4173)...");
execFileSync(process.execPath, [resolve(project, "node_modules/vite/bin/vite.js"), "build", "--outDir", dist, "--emptyOutDir", "--logLevel", "error"], {
  cwd: project,
  env: { ...process.env, VITE_MUSEUM_ORIGIN: "http://127.0.0.1:4173" },
  stdio: "inherit",
});
// simulator.html is the one path the service worker never rewrites to index.html.
copyFileSync(resolve(import.meta.dirname, "museum-parent.html"), resolve(dist, "simulator.html"));
copyFileSync(resolve(import.meta.dirname, "museum-parent.html"), resolve(work, "parent.html"));
console.log(`Using ${browserPath}
`);

const results = [];
const record = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  — ${detail}` : ""}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function startServer(port, root, mode) {
  const args =
    mode === "vite"
      ? [resolve(project, "node_modules/vite/bin/vite.js"), "preview", "--outDir", root, "--port", String(port), "--strictPort", "--host", "127.0.0.1"]
      : ["-e", staticServer(root, port)];
  const child = spawn(process.execPath, args, { cwd: project, stdio: "ignore" });
  return child;
}
function staticServer(root, port) {
  return `require("http").createServer((q,s)=>{const f=require("path").join(${JSON.stringify(root)},q.url.split("?")[0]==="/"?"simulator.html":q.url.split("?")[0]);require("fs").readFile(f,(e,b)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{"content-type":"text/html"});s.end(b)})}).listen(${port},"127.0.0.1")`;
}
async function waitHttp(url, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await sleep(200);
  }
  throw new Error(`server not up: ${url}`);
}

const server = startServer(4173, dist, "vite");
await waitHttp("http://127.0.0.1:4173/");
const chrome = spawn(browserPath, ["--headless=new", "--remote-debugging-port=9333", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "about:blank"], { stdio: "ignore" });
await waitHttp("http://127.0.0.1:9333/json/version");

async function openPage(url) {
  const target = await (await fetch(`http://127.0.0.1:9333/json/new?${encodeURIComponent(url)}`, { method: "PUT" })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.addEventListener("message", (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method) events.push(msg);
  });
  const send = (method, params = {}) =>
    new Promise((resolveSend, reject) => {
      id += 1;
      pending.set(id, (msg) => (msg.error ? reject(new Error(`${method}: ${msg.error.message}`)) : resolveSend(msg.result)));
      ws.send(JSON.stringify({ id, method, params }));
    });
  await send("Runtime.enable");
  await send("Page.enable");
  const evaluate = async (expression, contextId) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, ...(contextId ? { contextId } : {}) });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  return { ws, send, evaluate, events, targetId: target.id };
}

async function waitFor(page, expression, ms = 30000, label = expression) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    try {
      last = await page.evaluate(expression);
      if (last) return last;
    } catch (error) {
      last = error.message;
    }
    await sleep(150);
  }
  throw new Error(`timeout waiting for ${label} (last: ${JSON.stringify(last)})`);
}

// Helpers evaluated in the parent page; F is the same-origin EVOLVE iframe document.
const F = `document.getElementById("evolve").contentDocument`;
const W = `document.getElementById("evolve").contentWindow`;
const articles = `${F}.querySelectorAll('ol[aria-label] > li article')`;
const lastReply = `(() => { const a = ${articles}; return a.length ? a[a.length - 1].innerText : ""; })()`;
const activeGen = `(${F}.querySelector('#generations-heading')?.parentElement.querySelector('[aria-current="step"] .font-mono')?.textContent ?? "")`;
const packText = `(${F}.querySelector('#ai-pack-heading')?.parentElement.innerText ?? "")`;

async function ask(page, text) {
  const before = await page.evaluate(`${articles}.length`);
  await page.evaluate(`(() => {
    const w = ${W}; const d = ${F};
    const ta = d.querySelector('#message');
    Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(ta, ${JSON.stringify(text)});
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
    return true;
  })()`);
  await sleep(50);
  await page.evaluate(`${F}.querySelector('form button[type=submit]').click()`);
  await waitFor(page, `${articles}.length >= ${before + 2} && !${F}.querySelector('form button[type=submit]').disabled`, 30000, `reply to ${text}`);
  return page.evaluate(lastReply);
}

const page = await openPage("http://127.0.0.1:4173/simulator.html");
try {
  await waitFor(page, `${F}?.querySelector('#message') !== null`, 30000, "EVOLVE iframe");
  await waitFor(page, `${W}.navigator.serviceWorker.controller !== null`, 30000, "service worker control");
  record("Service worker installs and controls the EVOLVE page", true);

  const precached = await page.evaluate(`(async () => { const w = ${W}; const names = await w.caches.keys(); let urls = []; for (const n of names) { const c = await w.caches.open(n); urls.push(...(await c.keys()).map(r => new URL(r.url).pathname)); } return { names, urls }; })()`);
  const hasModel = precached.urls.some((u) => u.includes("/models/") || u.endsWith(".wasm"));
  record("Precache holds the shell and passages.json but no model or WASM", precached.urls.some((u) => u.includes("passages.json")) && !hasModel, `${precached.urls.length} cached URLs in ${precached.names.join(", ")}`);

  await waitFor(page, `${activeGen} === "Generation 1"`, 10000, "Gen 1 at start");
  record("Starts at Generation 1 with no museum message", true);

  await page.evaluate(`window.setGames(2)`);
  await waitFor(page, `${activeGen} === "Generation 3"`, 10000, "Gen 3 after progress");
  record("A trusted museum message unlocks Generation 3", true);
  // Dismiss the evolution notice if present.
  await page.evaluate(`(() => { const b = [...${F}.querySelectorAll('button')].find(x => /^Continue$/.test(x.textContent.trim())); b?.click(); return true; })()`);

  await waitFor(page, `${packText}.includes("Not installed")`, 10000, "pack missing state");
  record("AI pack panel says 'not installed' on a fresh profile", true);

  const first = await ask(page, "What is ELIZA?");
  record("Gen 3 keyword retrieval answers with a source (no AI pack)", first.includes("Source") && first.includes("ELIZA"), first.slice(0, 90).replace(/\n/g, " "));

  const mouldNoPack = await ask(page, "the mould that killed nearby bacteria in a hospital dish");
  record("Without the pack, a paraphrase is not matched and shows no neural badge", !mouldNoPack.includes("Matched by meaning"), mouldNoPack.slice(0, 90).replace(/\n/g, " "));
  const modelRequests = page.events.filter((e) => e.method === "Network.requestWillBeSent");
  void modelRequests;

  // Download the pack.
  const started = Date.now();
  await page.evaluate(`[...${F}.querySelectorAll('button')].find(b => b.textContent.startsWith('Download AI pack')).click()`);
  await waitFor(page, `${packText}.includes("Downloading") || ${packText}.includes("Installed")`, 10000, "download start");
  await waitFor(page, `${packText}.includes("Installed on this device")`, 300000, "pack installed");
  const downloadMs = Date.now() - started;
  record("AI pack downloads, verifies and installs", true, `${(downloadMs / 1000).toFixed(1)} s from local server`);
  const loadStart = Date.now();
  await waitFor(page, `${packText}.includes("Neural matching is ready") || ${packText}.includes("could not start")`, 180000, "model ready");
  const ready = (await page.evaluate(packText)).includes("ready");
  record("Neural model loads from the pack in the worker", ready, `${((Date.now() - loadStart) / 1000).toFixed(1)} s after install (desktop, headless)`);

  const mould = await ask(page, "the mould that killed nearby bacteria in a hospital dish");
  const badge = mould.match(/Matched by meaning · neural embedding · similarity ([0-9.]+)/);
  record("With the pack, the paraphrase is matched by meaning and labelled", Boolean(badge) && mould.includes("enicillin"), badge ? `similarity ${badge[1]}` : mould.slice(0, 120));

  const eliza2 = await ask(page, "What is ELIZA?");
  record("A keyword hit is never labelled as a neural match", !eliza2.includes("Matched by meaning"));

  await page.evaluate(`window.setGames(3)`);
  await waitFor(page, `${activeGen} === "Generation 4"`, 10000, "Gen 4");
  await page.evaluate(`(() => { const b = [...${F}.querySelectorAll('button')].find(x => /^Continue$/.test(x.textContent.trim())); b?.click(); return true; })()`);
  const g4 = await ask(page, "Plan a museum tour about ELIZA");
  await page.evaluate(`window.setGames(4)`);
  await waitFor(page, `${activeGen} === "Generation 5"`, 10000, "Gen 5");
  await page.evaluate(`(() => { const b = [...${F}.querySelectorAll('button')].find(x => /^Continue$/.test(x.textContent.trim())); b?.click(); return true; })()`);
  const g5 = await ask(page, "What is the future of the transistor?");
  record("Gen 4 and Gen 5 answer with sections", g4.length > 100 && g5.length > 100);

  const snapshot = `(() => { const a = [...${articles}]; return { count: a.length, text: a.map(x => x.innerText).join("\\n----\\n") }; })()`;
  const beforeReload = await page.evaluate(snapshot);
  await sleep(500); // let the IndexedDB write settle

  // Go offline for real: stop the only server.
  server.kill();
  await sleep(800);
  let offline = false;
  try {
    await fetch("http://127.0.0.1:4173/", { signal: AbortSignal.timeout(1500) });
  } catch {
    offline = true;
  }
  record("Server stopped (real offline for the page)", offline);

  await page.evaluate(`${W}.location.reload()`);
  await sleep(500);
  await waitFor(page, `${F}?.querySelector('#message') !== null && ${articles}.length > 0`, 30000, "offline reload");
  record("EVOLVE reloads offline from the service worker", true);
  await waitFor(page, `${activeGen} === "Generation 5"`, 10000, "Gen 5 after resend");
  record("Museum parent re-sends progress after EVOLVE_READY; Gen 5 restored", true);

  const afterReload = await page.evaluate(snapshot);
  record("Conversation history survives reload (IndexedDB)", afterReload.count === beforeReload.count, `${afterReload.count} messages`);
  record("Gen 4/5 sections and the neural badge survive reload", afterReload.text === beforeReload.text);

  await page.evaluate(`(() => { const b = [...${F}.querySelectorAll('button')].find(x => /^Continue$/.test(x.textContent.trim())); b?.click(); return true; })()`);
  await page.evaluate(`window.setGames(2)`);
  // A lower snapshot in the same session must be rejected (no downgrade).
  await sleep(400);
  record("Same-session downgrade is rejected", (await page.evaluate(activeGen)) === "Generation 5");

  const offlineLexical = await ask(page, "What is the transistor?");
  record("Offline: keyword retrieval still answers (Gen 5)", offlineLexical.includes("ransistor"), offlineLexical.slice(0, 90).replace(/\s+/g, " "));
  await waitFor(page, `${packText}.includes("Neural matching is ready")`, 120000, "offline model ready");
  const offlineNeural = await ask(page, "the mould that killed nearby bacteria in a hospital dish");
  record("Offline: neural matching works from the cached pack (Gen 5)", offlineNeural.includes("Matched by meaning") && offlineNeural.includes("enicillin"), (offlineNeural.match(/similarity [0-9.]+/) ?? [offlineNeural.slice(0, 90)])[0]);

  // Languages and RTL (offline).
  for (const [code, dir, sample] of [["fr", "ltr", "Pack IA"], ["ar", "rtl", "حزمة"], ["mey", "rtl", "باكة"], ["en", "ltr", "Offline AI pack"]]) {
    await page.evaluate(`${F}.querySelector('[data-locale="${code}"]').click()`);
    await sleep(200);
    const state = await page.evaluate(`({ dir: ${F}.documentElement.dir, lang: ${F}.documentElement.lang, pack: ${packText} })`);
    record(`Language ${code}: dir=${state.dir}, lang=${state.lang}, translated pack panel`, state.dir === dir && state.pack.includes(sample));
  }
  await page.evaluate(`${F}.querySelector('[data-locale="ar"]').click()`);
  const arabic = await ask(page, "ما هو الترانزستور؟");
  record("Arabic question answered offline", /[\u0600-\u06FF]/.test(arabic), arabic.slice(0, 80).replace(/\n/g, " "));
  await page.evaluate(`${F}.querySelector('[data-locale="mey"]').click()`);
  const mey = await ask(page, "شن هو ELIZA؟");
  record("Hassaniya question answered offline", /[\u0600-\u06FF]/.test(mey), mey.slice(0, 80).replace(/\n/g, " "));
  await page.evaluate(`${F}.querySelector('[data-locale="en"]').click()`);

  // Screenshots: desktop iframe, then mobile top-level (offline navigation).
  const desktop = await page.send("Page.captureScreenshot", { format: "png" });
  writeFileSync(resolve(shots, "desktop-gen5.png"), Buffer.from(desktop.data, "base64"));

  const mobile = await openPage("http://127.0.0.1:4173/");
  await mobile.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await mobile.send("Page.reload");
  await waitFor(mobile, `document.querySelector('#message') !== null`, 20000, "mobile offline load");
  const overflow = await mobile.evaluate(`document.documentElement.scrollWidth - document.documentElement.clientWidth`);
  record("Mobile 390px (top-level, offline): no horizontal overflow", overflow <= 0, `overflow ${overflow}px`);
  const shot = await mobile.send("Page.captureScreenshot", { format: "png" });
  writeFileSync(resolve(shots, "mobile-en.png"), Buffer.from(shot.data, "base64"));
  await mobile.evaluate(`document.querySelector('[data-locale="ar"]').click()`);
  await sleep(300);
  const overflowAr = await mobile.evaluate(`document.documentElement.scrollWidth - document.documentElement.clientWidth`);
  record("Mobile 390px Arabic RTL: no horizontal overflow", overflowAr <= 0, `overflow ${overflowAr}px`);
  const shotAr = await mobile.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  writeFileSync(resolve(shots, "mobile-ar.png"), Buffer.from(shotAr.data, "base64"));
  await mobile.evaluate(`document.querySelector('[data-locale="en"]').click()`);
  mobile.ws.close();
} catch (error) {
  record("Scenario aborted", false, error.message);
}

// Untrusted origin: a parent on another port must not unlock anything.
const viteAgain = startServer(4173, dist, "vite");
const other = startServer(4174, work, "static");
try {
  await waitHttp("http://127.0.0.1:4173/");
  await waitHttp("http://127.0.0.1:4174/parent.html");
  const evil = await openPage("http://127.0.0.1:4174/parent.html?target=http://127.0.0.1:4173/");
  await sleep(3000);
  await evil.evaluate(`window.setGames(4)`);
  await sleep(1500);
  const tree = await evil.send("Page.getFrameTree");
  const child = tree.frameTree.childFrames?.[0]?.frame;
  const world = await evil.send("Page.createIsolatedWorld", { frameId: child.id, worldName: "probe" });
  const gen = await evil.evaluate(
    `document.querySelector('#generations-heading')?.parentElement.querySelector('[aria-current="step"] .font-mono')?.textContent`,
    world.executionContextId,
  );
  const replies = await evil.evaluate(`window.log.length`);
  record("Untrusted origin (port 4174) cannot unlock a generation", gen === "Generation 1", `active: ${gen}; replies sent to untrusted parent: ${replies}`);
  evil.ws.close();
} catch (error) {
  record("Untrusted-origin check aborted", false, error.message);
}

viteAgain.kill();
other.kill();
page.ws.close();
chrome.kill();
writeFileSync(resolve(work, "results.json"), JSON.stringify(results, null, 2));
console.log(`Screenshots: ${shots}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
