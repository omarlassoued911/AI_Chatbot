# EVOLVE museum integration

EVOLVE is the page inside the iframe. The museum website is the parent. The museum is still being built, so this repository does not contain real game ids, a production museum URL, or a finished progression map.

The values the museum team still has to confirm are listed at the end.

## Embed EVOLVE

Replace the source with the deployed EVOLVE origin. That origin is not assigned yet.

```html
<iframe
  src="https://REPLACE-WITH-EVOLVE-DEPLOYMENT-ORIGIN/"
  title="EVOLVE"
  style="width: 100%; height: 100%; min-height: 40rem; border: 0;"
></iframe>
```

Give the iframe a stable element so the parent can check `event.source` against `iframe.contentWindow`.

## Trusted origin

Build EVOLVE with the exact origin of the museum page:

```bash
VITE_MUSEUM_ORIGIN=https://REPLACE-WITH-MUSEUM-ORIGIN
```

The value must be only `scheme://host:port`. No path, no wildcard, and no trailing slash. `http://localhost:5173` and `http://127.0.0.1:5173` are different origins.

If the variable is missing, empty, or contains `*`, EVOLVE accepts no parent messages.

Several exact origins can be comma-separated. A reply is sent only to an origin on that list. EVOLVE never uses `"*"` as `targetOrigin`.

## Progress message

`completedGameIds` is the full snapshot and the only source of truth. EVOLVE derives the generation from `src/integration/gameMap.ts`. `completedGames` and `currentGeneration` are optional. When they are present, they must match the snapshot and the map; a forged generation is rejected and is not applied. Omitting them is valid.

```js
const iframe = document.querySelector("iframe");

iframe.contentWindow.postMessage(
  {
    type: "MUSEUM_PROGRESS_UPDATE",
    version: 1,
    eventId: "evt-visit-1-2",
    sessionId: "visit-1",
    sequence: 2,
    sentAt: new Date().toISOString(),
    payload: {
      completedGameIds: ["game-example-1", "game-example-2"],
      completedGames: 2,
      currentGeneration: 3,
    },
  },
  "https://REPLACE-WITH-EVOLVE-DEPLOYMENT-ORIGIN",
);
```

`game-example-1` through `game-example-4` are placeholders in `src/integration/gameMap.ts`. They are not museum games.

| Placeholder id | Unlocks |
| --- | --- |
| none | Generation 1 |
| `game-example-1` | Generation 2 |
| `game-example-2` | Generation 3 |
| `game-example-3` | Generation 4 |
| `game-example-4` | Generation 5 |

The highest recognized id wins. Unknown ids do not unlock a generation. With the placeholder order, two completed games unlock generation 3. That mapping is not a promise that one real game equals one generation.

`eventId` must be unique. `sequence` must be a positive integer and must increase inside one `sessionId`. A new `sessionId` has its own sequence counter. Inside the same session, a snapshot that would lower the unlocked generation is rejected (`outdated`) and does not move that session's sequence. A different `sessionId` is treated as a new visit: its snapshot replaces the unlocked generation, which can be lower. That visit boundary is a proposed rule, not a museum decision.

EVOLVE replies only to a parent whose origin is on the trusted list, and only with that exact origin as `targetOrigin`:

- `EVOLVE_READY` when the iframe loads, once per configured exact origin. The browser delivers it only when the parent origin matches.
- `EVOLVE_PROGRESS_RESULT` with `accepted`, `reason`, and the derived `currentGeneration`.
- `EVOLVE_STATE_UPDATE` after an accepted update.

Messages from the EVOLVE window itself are rejected. EVOLVE has to be inside an iframe whose parent is the trusted page.

The parent should check `event.source === iframe.contentWindow`, `event.origin` against the EVOLVE deployment origin, and the message type, version, and payload. The development simulator does that in `src/integration/childMessage.ts`. Use the real EVOLVE origin there once it exists; `https://museum.example` in tests is a placeholder, not a museum website. Reasons include `unconfigured`, `origin`, `source`, `version`, `payload`, `duplicate`, `out_of_order`, and `outdated`.

Messages do not contain the conversation.

## What a valid update changes

Generation 1 is available immediately. Only an accepted parent message can change the unlocked generation. The same conversation stays on screen. Older replies keep the generation that wrote them. The visitor can ask the first question again with the new engine.

Conversation text is stored in IndexedDB and reloads with the page. The unlocked generation is not read from storage, the address bar, or a control inside EVOLVE. After a reload, EVOLVE shows generation 1 until the parent sends a valid snapshot. Send that snapshot again after `EVOLVE_READY`.

## Replace the development simulator

`simulator.html` is a local stand-in parent. `npm run dev` serves it at `/simulator.html`. The production build input is only `index.html`, so the simulator is not in `dist`.

Local check:

1. Set `VITE_MUSEUM_ORIGIN` in `.env.development` to the exact dev-server origin.
2. Run `npm run dev`. The dev server is pinned to `127.0.0.1:5173` so it matches `.env.development`.
3. Open `http://127.0.0.1:5173/simulator.html`.
4. Use “Complete next placeholder game” for a valid update.
5. Use the other buttons for a duplicate, an old sequence, a bad version, a mismatched generation, an unknown id, a smaller snapshot, a malformed payload, an unknown message type, and a new visit.

The banner says **DEVELOPMENT SIMULATION — NOT REAL MUSEUM PROGRESS**.

When the museum site exists, stop using `simulator.html`. Embed the built EVOLVE page, set `VITE_MUSEUM_ORIGIN` to the museum origin at build time, replace `gameGenerationMap`, and send `MUSEUM_PROGRESS_UPDATE` from the real parent. Do not ship the simulator.

## Still to be agreed

- The museum page origin.
- The EVOLVE deployment origin.
- The real game ids.
- Which completed ids unlock which generation.
- The museum's `sessionId` format.
- Whether the parent resends the full snapshot after `EVOLVE_READY`. The current receiver expects that resend, because a reload does not restore the unlock.
- Whether a new `sessionId` may lower the unlocked generation. The receiver allows it.
- The snapshot id character set and the maximum of 20 ids.
- Whether `completedGames` and `currentGeneration` should stay optional checks or become required.
- Hosting for the optional offline AI pack. Deploy the whole `dist/` folder as-is. The large files are already split into 20 MiB pieces (`model_quantized.onnx.part0`…`part5`, `ort-wasm-simd-threaded.asyncify.wasm.part0`…`part1`), so no file exceeds 20 MiB and free hosts with a per-file cap work, for example Cloudflare Pages (25 MiB per file). The host must serve these files with HTTP 200 and their real bytes, never the `index.html` fallback page. EVOLVE checks the exact total size and rejects anything else. The total is about 162 MB, and only visitors who press "Download AI pack" fetch it.
- Whether EVOLVE and the museum share a site. If EVOLVE runs on a different site from the museum page, browsers partition iframe storage by the top-level site. The conversation, the quiz scores, the offline cache and the AI pack are then stored per museum site. Some browsers may also block that storage. EVOLVE keeps working without storage (in memory, keyword retrieval only), but offline use inside the iframe then needs testing on the real deployment.
- Possible lead for the game ids, not confirmed: the museum knowledge file `innovations_rag_fr_improved_v1.1.json` describes a game ("jeu") for H01, H02, H03, H04 and F01–F04. Nothing in EVOLVE uses these ids until the museum team confirms the mapping.
