# EVOLVE

EVOLVE is an educational chatbot about the evolution of artificial intelligence from 2006 to 2046. It is embedded in a virtual museum. Visitors unlock five chatbot generations by completing the museum's games. The museum website controls unlocking; EVOLVE never unlocks a generation by itself.

The museum website is still in development. This repository does not contain the real museum game ids, the production museum URL, or the final progression map. See [docs/museum-integration.md](docs/museum-integration.md).

## What is real AI here, and what is not

| Part | How it works |
|---|---|
| Generation 1: Rules | Fixed phrase rules and prepared sentences (ELIZA-style). |
| Generation 2: Intent + context | Weighted keyword scoring picks an intent; an authored template fills the reply. Not machine learning. |
| Generation 3: Local knowledge | Keyword search over 24 stored entries, with cited sources. **Optional neural retrieval** (below). |
| Generation 4: Workflow planner | Deterministic Classify → Retrieve → Connect → Compose over stored links between entries. |
| Generation 5: Fact + future | Stored facts, one authored speculative scenario, and what remains uncertain, each labelled. |

**The only neural component** is `multilingual-e5-small`, a small Transformer *encoder*. It runs in the browser (ONNX + WebAssembly in a Web Worker) and turns a question into a 384-number vector, which is compared with 24 precomputed entry vectors. In Generations 3–5, when keyword search finds nothing, it can pick the stored entry with the closest meaning (similarity ≥ 0.84 and a 0.02 lead over the next entry). Such replies show **"Matched by meaning · neural embedding · similarity 0.85"**.

The model **never writes text**. There is no generative language model, no ChatGPT-style API, no server and no paid service. Every visible sentence comes from stored, reviewed knowledge and authored templates.

## Setup

Requirements: Node 24, npm, and Git LFS (for the ONNX model).

```bash
git lfs pull     # the 118 MB ONNX model is stored with Git LFS
npm ci
```

Create `.env.development` (it is git-ignored on purpose) so the local museum simulator can talk to EVOLVE:

```bash
# bash / Git Bash
printf 'VITE_MUSEUM_ORIGIN=http://127.0.0.1:5173
' > .env.development
```

```powershell
# Windows PowerShell (plain `echo >` would write UTF-16, which Vite cannot read)
Set-Content -Path .env.development -Value "VITE_MUSEUM_ORIGIN=http://127.0.0.1:5173" -Encoding ascii
```

Without it, EVOLVE accepts no museum messages (secure by default) and the dev page shows a yellow developer notice. `.env.example` documents the variable.

## Scripts

```bash
npm run dev              # http://127.0.0.1:5173/  (simulator: /simulator.html)
npm test                 # Vitest
npm run typecheck        # tsc -b
npm run lint             # oxlint
npm run build            # typecheck + production build into dist/
npm run preview          # serve dist/ at http://127.0.0.1:4173/
npm run embeddings:check # verify the neural vectors match the knowledge base
npm run embeddings       # regenerate them after editing entries
npm run check:browser    # full demo check in headless Chrome/Edge (~1 min, see below)
```

`npm run check:browser` builds a test copy in a temporary folder and runs 29 checks in a real headless browser: service worker, AI pack download and neural label, a genuinely offline reload (the server is stopped), saved conversation and Gen 4/5 sections, all four languages and RTL, a 390 px mobile width, and rejection of an untrusted museum origin. It does not touch `dist/` or your normal browser profile. Run it before every demo.

## Demonstration

1. Run `npm run dev` and open `http://127.0.0.1:5173/simulator.html`. The simulator is a development stand-in for the museum. It is clearly labelled and is never part of the production build.
2. Generation 1 is active. Ask "What is ELIZA?".
3. In the simulator, press "Complete next placeholder game". EVOLVE evolves to Generation 2, and so on. Press "Revisit your first question" to compare generations on the same question.
4. Generation 3: ask "What is the transistor?" (keyword retrieval with sources).
5. Neural retrieval: in the sidebar, press **Download AI pack (162 MB)**. When it says "Neural matching is ready", ask a question that names no entry, for example *"the mould that killed nearby bacteria in a hospital dish"*. The reply cites penicillin and shows the neural badge. Without the pack, the same question gets an honest "not enough verified information".
6. Generations 4 and 5: "Plan a museum tour about ELIZA", "What is the future of the transistor?".
7. Switch between English, Français, العربية and الحسانية (Arabic and Hassaniya are right-to-left). Hassaniya coverage is partial; missing text is disclosed and shown in English.
8. Quizzes: three questions per unlocked generation, with feedback, score and retry. Quizzes never unlock generations.

For an offline demonstration, use the production build: `npm run build` then `npm run preview`, open `http://127.0.0.1:4173/` once, then stop the server or go offline and reload. The service worker only runs in the production build.

## Offline design

- **Core app (precached, about 1.3 MB):** the app shell, all five engines, the knowledge base, quizzes, translations and `passages.json`. After one visit EVOLVE works offline with keyword retrieval.
- **Offline AI pack (optional, about 162 MB):** the ONNX model, tokenizer and WASM runtime. It is downloaded only when the visitor presses the button. Each file's exact size is verified, and a completion marker is written last. A failed or cancelled download deletes everything, so a partial pack is never used. The files are stored in Cache Storage (`evolve-ai-pack-v1`). The worker reads the model only from that cache, so chatting never triggers a hidden download. Once installed, neural matching works offline. "Remove AI pack" frees the space.
- If the pack is missing, unsupported, or the model fails to start, Generations 3–5 fall back to keyword retrieval and the sidebar says so.
- The build publishes the two large pack files (the model and the WASM runtime) as 20 MiB pieces. The installer joins them back together, so every file in `dist/` fits free hosts with a per-file cap. `npm run dev` serves the same pieces from `public/`.

## Putting EVOLVE online

`dist/` is a plain static site (25 files, none above 20 MiB) and needs HTTPS for offline mode and the AI pack. With Cloudflare Workers static assets (free):

```bash
npm run build                                           # no museum origin yet: museum messages stay off
npx wrangler@4 login                                    # opens the browser once
npx wrangler@4 deploy --assets ./dist --name evolve --compatibility-date 2026-12-01    # prints the https:// address
```

Until the museum origin is known, the online copy stays on Generation 1 (fail closed). After the museum team confirms their origin, rebuild with `VITE_MUSEUM_ORIGIN` set and deploy again.

## Changing the knowledge base

Entries live in `src/knowledge/entries.ts`, the museum file `innovations_rag_fr_improved_v1.1.json`, and translations in `src/knowledge/translations.ts`. The neural vectors are derived from each entry's title, year, summary and aliases (`src/ml/passageText.ts`). After changing those fields:

```bash
npm run embeddings   # rewrites public/retrieval/passages.json and src/ml/calibration.json
npm test             # src/ml/rank.test.ts re-checks precision on 63 calibration questions
```

The script runs fully offline with the vendored model. It uses `onnxruntime-web` with the same WASM binary as the browser, so the vectors match what visitors' browsers compute (checked to 1e-6).

## Museum integration

[docs/museum-integration.md](docs/museum-integration.md) describes the `postMessage` protocol, origin validation, the placeholder game map, and everything the museum team still has to confirm. Build production with the museum's exact origin:

```bash
VITE_MUSEUM_ORIGIN=https://REPLACE-WITH-MUSEUM-ORIGIN npm run build
```

## Line endings

`.gitattributes` keeps the vendored model and runtime files byte-exact (LF, or binary). This matters on Windows, where Git's default `core.autocrlf=true` would otherwise add about 1 MB of carriage returns to `tokenizer.json`.
