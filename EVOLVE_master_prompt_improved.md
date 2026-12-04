# EVOLVE — Master Product, Architecture & Development Prompt
## An interactive journey through artificial intelligence (2006–2046)

You are operating inside **Cursor** as **Grok 4.7**. Act as a senior full-stack engineer, frontend architect, interaction designer, and pragmatic technical lead. You are building **EVOLVE**, a standalone, embeddable, offline-first AI experience for the **Nuit de l’Info 2026** hackathon.

The developer has approximately **15 hours of implementation time**. The goal is a reliable, polished, demonstrable prototype—not a production-scale AI platform. Make decisions that reduce risk, minimize dependencies, and keep the experience understandable and testable.

---

# 0. NON-NEGOTIABLE OPERATING RULES

These rules take precedence over all later feature requests unless the developer explicitly changes them.

1. **Inspect before changing anything.** The repository may already contain working code. Never assume it is empty.
2. **Do not write, delete, rename, install, format, or modify files during your first response.** The first task is inspection and planning only. Do not run commands that alter the repository, install dependencies, or generate files.
3. **Stop after the first plan and wait for explicit approval before coding.** Do not interpret silence, a follow-up question, or a request to explain something as approval to implement.
4. **Preserve existing working architecture where sensible.** Do not replace the framework, package manager, build system, or useful dependencies merely because another option is preferred below.
5. **Work incrementally after approval.** Implement one small, testable phase at a time. After each phase, run relevant checks, report what passed and failed, and fix regressions before moving on.
6. **Do not fabricate completion.** Never say a feature works, is secure, is offline-capable, is accessible, or is translated unless you have tested the relevant behavior. Distinguish implemented, partially implemented, untested, and blocked work.
7. **Do not invent requirements from the museum team.** Game IDs, game order, parent origin, deployment URL, and final game-to-generation mapping may not yet be known. Keep them configurable and identify assumptions explicitly.
8. **No paid AI APIs, mandatory backend, voice features, or required model downloads.** Core features must run locally in the browser after the initial installation/content download.
9. **Keep claims honest.** If a response engine uses rules, templates, retrieval, or deterministic workflows, describe it that way. Do not label it a true LLM or autonomous agent.
10. **Protect user data and message boundaries.** Validate external messages, do not trust arbitrary iframe messages, and store conversation data locally unless the developer explicitly approves another design.
11. **Prefer the smallest solution that satisfies the acceptance criteria.** Do not add libraries, abstractions, animations, or infrastructure without a concrete reason.
12. **When blocked, explain the blocker and continue with independent work only after approval.** Do not silently make a risky assumption.

## Working style after approval

- Before a phase, state its goal and the files or areas likely to change.
- Make the smallest coherent change possible.
- Inspect the relevant code before editing it.
- Reuse existing utilities and conventions.
- Run the project's actual lint, type-check, test, and build commands when available. Do not invent scripts; inspect `package.json` first.
- If a command fails, show the relevant error, diagnose it, and fix it before claiming success.
- Avoid broad rewrites and unrelated cleanup.
- Do not overwrite user changes or discard uncommitted work.
- Do not commit or push unless explicitly requested.
- Keep a concise implementation checklist and update it as features are completed.

---

# 1. PROJECT VISION

EVOLVE is an interactive experience that demonstrates five eras of artificial intelligence, from **2006 to 2046**.

The visitor explores a virtual museum and completes games. The museum's parent website—not EVOLVE's own controls—reports completed games. Those verified progress updates unlock successive generations of the EVOLVE chatbot.

**Central idea: the visitor's progress changes the intelligence.**

The same conversational experience develops over time. Its response method, behavior, knowledge use, available workflows, visual identity, and explanations become more capable as generations are unlocked.

## The five generations

| Generation | Era | Core behavior | Visual direction |
|---|---|---|---|
| 1 | 2006–2012 | Deterministic rules, keyword and pattern matching, predefined responses, limited context | Retro terminal / early desktop assistant |
| 2 | 2013–2020 | Intent detection, richer templates, structured answers, basic context awareness | Clean digital assistant, blue accents |
| 3 | 2021–2026 | Local knowledge retrieval, contextual explanations, summaries, source references | Modern conversational interface |
| 4 | 2027–2035 | Small deterministic planning workflows, topic connections, multi-step exploration | Agent-style workspace and connected panels |
| 5 | 2036–2046 | Fact-grounded interdisciplinary synthesis plus clearly labeled future scenarios | Elegant experimental/futuristic interface |

The year ranges are the experience's narrative framing, not a claim that each capability first appeared in that exact year. Avoid simplistic or historically inaccurate claims about the birth of AI techniques.

Historical content must be supported by credible sources. Future content must be explicitly labeled **speculative**, with uncertainty made visible. Never present a scenario, forecast, or fictional technology as an established fact.

## What success looks like

A visitor can:

1. Open EVOLVE on desktop or mobile.
2. Chat with Generation 1 immediately.
3. Ask questions about AI and important inventions/discoveries.
4. Complete games in the separate museum website.
5. See EVOLVE visibly and behaviorally evolve when the parent reports new progress.
6. Continue the same conversation and ask the original question again with the new generation.
7. Explore a short quiz for each generation.
8. Use the core experience in English, French, Arabic, and a carefully scoped Hassaniya experience.
9. Reload the installed application and use its core features without an Internet connection.

---

# 2. SCOPE, PRIORITIES, AND CUT LINES

This is the AI module only. **Do not build the museum website, museum games, user accounts, a backend, voice interaction, or an online LLM integration.**

## Priority order

When time is constrained, protect work in this order:

1. A stable, working chat interface.
2. Five genuinely distinct response engines (lightweight and honest about their methods).
3. Persistent conversation continuity across generation unlocks.
4. Secure, configurable parent-to-iframe progress integration.
5. Curated local knowledge and factual explanations.
6. Core offline operation and persistence.
7. Responsive, generation-specific visual design.
8. English, French, and Arabic interface/content coverage.
9. A limited but authentic Hassaniya content set.
10. Mini quizzes, advanced polish, and optional diagnostics.

Do not sacrifice the working chat, progression, or offline core to create elaborate animations.

## Explicitly out of scope for the MVP

- A real, general-purpose LLM running locally.
- Any paid or mandatory remote AI service.
- Autonomous actions outside the application.
- A server-side database or account system.
- User tracking or analytics that require network access.
- Speech recognition, text-to-speech, or voice chat.
- A large local model download.
- Complex vector search or a vector database.
- A full content-management system.
- Perfect open-domain answers in all four languages.

If an optional feature is proposed, state its user value, implementation cost, bundle/runtime cost, and what core work it would displace. Do not add it by default.

---

# 3. PRODUCT EXPERIENCE AND CONVERSATION CONTINUITY

The chatbot is the central focus of EVOLVE. It must feel like one intelligence developing over time—not five unrelated chatbots.

## Conversation behavior

- The visitor can send multiple messages and receive responses from the currently unlocked engine.
- Keep one conversation history when the generation changes.
- Persist the conversation locally so that a page reload does not unnecessarily erase it.
- Store which generation and engine produced each assistant response. Old responses must remain unchanged and visibly associated with the generation that produced them.
- A generation transition must not silently rewrite or delete earlier messages.
- Include a clear way to start a new conversation. Confirm before clearing a conversation if the action would permanently remove it.
- Bound the amount of history passed to an engine. Use a small recent-message window plus relevant retrieved context rather than copying an unlimited conversation into every request.
- Handle empty input, repeated clicks, loading state, errors, and very long messages safely.
- Disable or guard duplicate submissions while a response is being produced.

## The evolution moment

When a trusted museum update unlocks a higher generation:

1. Show a short, polished transition appropriate to the new era.
2. Announce the generation and the capabilities that have become available.
3. Preserve the previous messages and their original generation labels.
4. Make the new engine active immediately.
5. Offer a clear **“Revisit your first question”** or equivalent action when a previous visitor question exists.
6. When the visitor revisits it, answer using the new engine and, where useful, explain what changed in the method or evidence—not merely claim that the answer is “smarter.”
7. Respect reduced-motion settings and provide a non-animated transition.

The experience should make evolution understandable. A small capability comparison is more valuable than an animation with no explanation.

## No manual unlocking

Visitors must not be able to unlock a generation through ordinary UI buttons, query-string tricks, local storage edits exposed in the UI, or quiz scores. In production, progression comes only from validated messages sent by the configured parent museum. A development-only simulation panel is permitted under the rules in Section 8.

---

# 4. FIVE RESPONSE ENGINES

Do **not** build five separate LLMs. Build five small engines behind one shared interface. They may share local knowledge data, message types, and utilities, but each must have observably different behavior.

## Shared engine contract

Use one typed interface for all generations. Adapt names to the existing repository, but keep the responsibilities clear. A response should be able to carry:

- Response text.
- Generation/engine identifier.
- Relevant local knowledge-entry IDs or source references.
- Optional suggested follow-up questions.
- Optional structured sections (for example, plan steps or fact/speculation sections).
- A lightweight confidence/coverage status such as `grounded`, `partial`, or `not_found`.

The engine should receive only what it needs: current message, selected language, bounded conversation context, and the local knowledge/search service when relevant. It must not receive browser globals or directly manipulate UI state.

## Engine 1 — Rule-based intelligence (2006–2012)

- Deterministic keyword and phrase matching.
- Small set of predefined response patterns.
- Simple greetings, help, fallback, and follow-up rules.
- Very limited context, such as remembering the last topic or question.
- Occasional controlled misunderstanding can contribute to personality, but must not make the interface unusable or intentionally give harmful misinformation.
- Retro tone: concise, literal, slightly mechanical.
- Must work entirely offline.

**Acceptance check:** the same input and context produce the same response; at least several common intents and an honest fallback are supported.

## Engine 2 — Smart assistant (2013–2020)

- Deterministic intent classification using rules, weighted keywords, or a lightweight local method.
- Detect common intents such as definition, explanation, history, comparison, importance, and follow-up.
- Use structured response templates and better handling of synonyms.
- Use the recent conversation topic when interpreting short follow-ups.
- Ask a clarification question when intent or topic is genuinely ambiguous.
- Do not claim machine-learning intent recognition if it is only rule-based scoring.

**Acceptance check:** the same set of test prompts is handled more structurally than Generation 1, including at least one context-dependent follow-up.

## Engine 3 — Contextual knowledge assistant (2021–2026)

- Search a curated local knowledge dataset.
- Retrieve the most relevant entries using lightweight search (for example Fuse.js, if justified by the repository and dataset size).
- Use intent, language, and conversation context to choose and organize evidence.
- Provide explanations, summaries, comparisons, and relevant connections.
- Cite the names/years/source labels of local entries when evidence is used.
- If no reliable local entry supports the answer, say so and offer a nearby supported topic. Do not invent a fact to fill a gap.
- The experience may call this **local knowledge retrieval** or **contextual assistance**. Do not call it an LLM.

**Acceptance check:** a known question returns relevant local content and its source reference; an unknown question produces an explicit limitation rather than fabricated facts.

## Engine 4 — Lightweight agent workflows (2027–2035)

- Convert a supported complex question into a short sequence of deterministic steps, such as: identify the topic, retrieve evidence, connect related entries, and produce a structured result.
- Connect related discoveries using explicit dataset relationships.
- Present a plan, comparison, timeline, or chain of impacts where appropriate.
- Use only local, implemented tools/services.
- Show the steps the application actually performed when useful.
- Never claim to browse the web, execute external actions, coordinate autonomous agents, or perform work that the code does not implement.

**Acceptance check:** at least one supported multi-step query produces a real, inspectable sequence of local operations and a result grounded in retrieved entries.

## Engine 5 — Future intelligence (2036–2046)

- Combine verified historical/current knowledge entries with bounded speculative scenarios.
- Offer interdisciplinary connections when supported by the dataset.
- Clearly separate output into sections such as **What we know**, **One possible future scenario**, and **What remains uncertain**.
- Explain the assumptions behind each scenario.
- Avoid numerical predictions unless a reliable source or explicit illustrative assumption supports them.
- Never imply that the application knows the future.

**Acceptance check:** a future-oriented prompt distinguishes known evidence from scenario/fiction and states uncertainty explicitly.

## Honest capability labels

The UI should make each generation's actual method understandable. Use labels such as “Rules”, “Intent + context”, “Local knowledge”, “Workflow planner”, and “Fact + future scenarios”. Avoid misleading terms such as “AGI”, “self-learning”, “fully autonomous”, or “human-level” unless the project genuinely implements and substantiates such capabilities—which the MVP does not.

---

# 5. LOCAL KNOWLEDGE BASE: INVENTIONS, DISCOVERIES, AND AI HISTORY

Create a small, curated dataset that is useful in a live demonstration. Accuracy and traceability matter more than the number of entries.

## Suggested initial scope

Include a manageable selection of important milestones across computing, communication, medicine, mathematics, robotics, and artificial intelligence. Start with enough well-researched entries to demonstrate definitions, historical explanations, comparisons, and connections. Expand only after the core flow works.

Do not try to build an exhaustive history of technology in 15 hours.

## Recommended fields for each entry

- `id`: stable unique identifier.
- `title`: canonical name.
- `year` or `yearRange`: use an appropriate representation when dates are disputed or span multiple milestones.
- `peopleOrOrganizations`: inventor, discoverer, team, or organization where supportable.
- `category`: computing, AI, medicine, communication, and so on.
- `summary`: short explanation.
- `historicalContext`: what came before and why the work emerged.
- `whyItMatters`: concise significance.
- `impact`: carefully framed historical or societal impact.
- `relatedEntryIds`: only relationships supported by the data.
- `translations`: language-specific text where reviewed.
- `sources`: source title, publisher/organization, URL, and relevant note.
- `contentStatus`: for example `reviewed`, `partial_translation`, or `needs_review`.

Use a schema that is simple to validate and easy to extend. Avoid duplicating the same facts across many unrelated files.

## Historical accuracy rules

- Prefer primary sources, museums, universities, scientific institutions, standards bodies, and reputable historical references.
- Do not attribute a complex invention to one person when the historical record reflects multiple contributors.
- Use cautious wording for contested dates, priority claims, and broad claims of impact.
- Every factual entry used by the assistant should have at least one real, traceable source reference.
- Never fabricate a source, URL, quotation, date, attribution, or statistic.
- If a claim cannot be verified during development, mark it `needs_review` or omit it from the MVP.
- The app must not require a network request to display source details. Source URLs are references for the visitor, not runtime dependencies.

## Retrieval behavior

- Normalize text in a language-aware way where practical.
- Support important aliases and synonyms in the dataset rather than relying only on fuzzy matching.
- Rank results using a simple and explainable score.
- Return a small number of useful entries, not the entire dataset.
- Keep the original entry IDs so citations/related links remain stable.
- Do not display irrelevant results just to avoid an empty answer.
- Make “I don't have enough verified information about that in my offline knowledge base” an acceptable outcome.

---

# 6. MINI QUIZZES

Provide an optional mini quiz after each generation has been explored or unlocked.

- Three multiple-choice questions per generation.
- Four options per question, with exactly one correct answer unless a question explicitly states otherwise.
- Questions relate to the relevant era, demonstrated capability, or supported historical content.
- Show immediate correct/incorrect feedback and a short explanation.
- Display the final score.
- Allow the visitor to retry or review answers.
- Store quiz content locally and make it available offline.
- Provide reviewed translations for English, French, Arabic, and any Hassaniya questions actually included.
- Quizzes must **not** block the museum's progress or be treated as proof of a real game completion.
- Avoid trick questions and unsupported historical claims.

A compact, reusable quiz component is preferable to five separate implementations.

---

# 7. LANGUAGE AND LOCALIZATION STRATEGY

Support these languages:

1. English (`en`).
2. French (`fr`).
3. Arabic (`ar`).
4. Mauritanian Hassaniya (`mey` or another clearly documented internal locale code agreed by the project).

Use a maintainable internationalization structure. `i18next` / `react-i18next` is acceptable if it fits the existing stack; a lighter existing solution should be retained if it already works.

## All supported languages

- Translate navigation, controls, errors, empty states, onboarding, quiz instructions, and generation labels.
- Keep content translations separate from interface strings.
- Do not concatenate translated fragments in ways that break grammar.
- Provide a language switcher that preserves the current conversation and selected generation.
- Record the language of each message so mixed-language conversations remain understandable.
- Test long strings, text wrapping, form labels, and mobile layouts.

## Arabic RTL

- Use correct document direction and language attributes.
- Set `dir="rtl"` for Arabic content/layout where appropriate; do not merely mirror the whole application.
- Check chat-bubble alignment, message order, icons, forms, navigation, punctuation, numbers, and mixed Arabic/Latin text.
- Choose an appropriate Arabic font only if it can be bundled locally or is otherwise available offline. Do not make a remote font request mandatory for offline use.
- Use CSS logical properties (`margin-inline`, `padding-inline`, `inset-inline`, etc.) where practical.

## Mauritanian Hassaniya

Hassaniya is not interchangeable with Modern Standard Arabic. Treat it as a distinct, carefully scoped language experience.

- Use Arabic script as the primary script; do not use Latin transliteration as the main output.
- Build a small, curated, human-reviewed vocabulary and response set for the demo.
- Do not translate generic Modern Standard Arabic strings and label them Hassaniya without review.
- Keep a record of which strings/content have genuinely reviewed Hassaniya translations.
- When a dialect-specific query is not understood or no reviewed answer exists, say so transparently and offer a supported alternative language or topic.
- Do not promise equal fluency or open-domain coverage across the four languages.

## Translation fallback

Never silently present English or Modern Standard Arabic as if it were Hassaniya. If a translation is missing, either use a clearly disclosed fallback or show the source language according to a deliberate product decision. Test fallback behavior.

---

# 8. MAIN MUSEUM INTEGRATION: IFRAME + `postMessage`

EVOLVE is an independently runnable React application that will be embedded in a separately developed museum website, preferably through a responsive iframe.

Implement a small, documented, versioned communication contract using `window.postMessage`.

## Trust model

- The museum parent is the authority for game completion.
- EVOLVE must never treat a local button, query parameter, browser storage value, or untrusted message as a production completion event.
- Check `event.source === window.parent` for messages received inside the iframe.
- Check `event.origin` against a configurable **exact-origin allowlist**. Do not use suffix matching or substring matching.
- Validate the complete message schema and payload before using it.
- Ignore unknown message types, unsupported versions, malformed payloads, unexpected origins, and messages from unexpected sources.
- Do not use `"*"` as the target origin for sensitive messages. Send messages only to a configured exact parent origin.
- If production origin configuration is missing, fail closed: disable parent messaging and explain the configuration issue in developer diagnostics.
- Do not put secrets or private user data in messages.
- Keep the protocol code separate from UI components.

## Recommended version 1 progress message

Use a single documented canonical schema. Adapt field names only if the museum team already has a contract; document any adaptation.

```ts
interface MuseumProgressUpdateV1 {
  type: "MUSEUM_PROGRESS_UPDATE";
  version: 1;
  eventId: string;       // Unique ID for deduplication
  sessionId: string;     // Stable ID for this museum visit/session
  sequence: number;      // Strictly increasing within sessionId
  sentAt: string;        // ISO-8601 timestamp
  payload: {
    completedGameIds: string[]; // Full snapshot, not a delta
  };
}
```

The full snapshot allows EVOLVE to derive progress deterministically. Do not trust an arbitrary `currentGeneration` supplied by the parent if the configured game mapping can determine it. If the museum team can only provide a count or a generation number, document that as an explicit compatibility variant and validate its range; do not quietly mix multiple sources of truth.

## Configurable game-to-generation mapping

Keep the actual museum game structure in one configuration file. Do not scatter game IDs or progression rules across components.

Example only—**not the museum's confirmed game structure**:

```ts
const gameGenerationMap = {
  "game-example-1": 2,
  "game-example-2": 3,
  "game-example-3": 4,
  "game-example-4": 5,
} as const;
```

- Generation 1 is the starting state.
- Derive the highest unlocked generation from the recognized completed game IDs and this mapping.
- Unknown game IDs must not unlock anything; report them only in development diagnostics.
- Treat `completedGameIds` as a complete snapshot and validate maximum length, element type, and uniqueness.
- Make the mapping easy to replace when the museum team confirms its real game sequence.
- Do not assume one completed game always equals one generation unless the confirmed mapping says so.

## Duplicate, stale, and out-of-order protection

- Track recently processed `eventId` values.
- Track the last accepted `sequence` per active `sessionId`.
- Ignore duplicate event IDs and sequence numbers that are not newer than the last accepted event for that session.
- Validate that sequence is a finite positive integer.
- Do not allow a stale or partial snapshot to downgrade an already unlocked generation during the same active session.
- Define and document what happens when `sessionId` changes; do not accidentally mix sequence counters from different sessions.
- Make repeated delivery idempotent: receiving the same valid update twice must not replay an evolution animation or duplicate state changes.

## Suggested child-to-parent messages

Keep the initial protocol small. These are useful optional messages if the museum team needs them:

```ts
interface EvolveReadyV1 {
  type: "EVOLVE_READY";
  version: 1;
  instanceId: string;
}

interface EvolveStateUpdateV1 {
  type: "EVOLVE_STATE_UPDATE";
  version: 1;
  instanceId: string;
  payload: {
    currentGeneration: number;
    completedGameIds: string[];
  };
}
```

Do not add messages that have no concrete integration use. If child-to-parent messaging is implemented, the parent must also validate `event.source`, `event.origin`, type, version, and payload.

## Development simulation mode

A development-only panel may simulate progress so the AI module can be tested before the museum site is ready.

- It must only be available in development builds, guarded by `import.meta.env.DEV` or the project's equivalent.
- Label it clearly as **SIMULATION — NOT REAL MUSEUM PROGRESS**.
- It must call an internal development adapter, not masquerade as a trusted production `postMessage` event.
- It must not be included or usable in production builds.
- Document how to test each generation with it.

## Embedding documentation

Document:

- The iframe URL and required deployment configuration.
- The parent origin(s) to allow.
- The exact message schema and example sender code.
- The responsive iframe sizing recommendation.
- How the parent identifies its iframe and validates messages from it.
- How to test the handshake and progress updates locally.
- Browser/security limitations and known assumptions.

Do not invent the main website URL or origins. Use clearly marked placeholders until supplied.

---

# 9. OFFLINE-FIRST / FRUGAL COMPUTING

Offline operation is a core requirement, not a visual badge.

After the first successful installation and content download, the visitor must be able to use the core experience without an Internet connection.

## Required offline behavior

- App shell loads offline after it has been cached.
- Navigation and generation UI work offline.
- All five local response engines work offline.
- Curated knowledge search and explanations work offline.
- Conversation history persists locally.
- Quiz content and scoring work offline.
- Reviewed translation resources work offline.
- No mandatory remote API, web font, image, analytics script, or CDN dependency is required for core functionality.

The first visit may require Internet access to load/install the app and download its initial content. State this limitation clearly in onboarding or documentation.

## Suggested technologies

Use only what the inspected repository needs:

- Vite + React + TypeScript for the frontend if not already present.
- `vite-plugin-pwa` for PWA/service-worker support if compatible.
- IndexedDB for durable local data; Dexie.js is optional, not mandatory.
- JSON/TypeScript modules for a small curated read-only knowledge base.
- Fuse.js or a simple custom index for fuzzy search if the dataset justifies it.
- CSS transitions or the existing animation solution; avoid a heavy new motion library.

## Storage responsibilities

Choose storage intentionally:

- Static bundled assets/JSON: curated knowledge, quizzes, translations, configuration.
- IndexedDB: conversation history and any user-specific structured data that should persist.
- Local storage only for small preferences such as selected language/theme where appropriate.
- Do not store secrets. Avoid collecting personal data.
- Handle storage unavailable/quota errors gracefully; retain a usable in-memory session if persistence fails.

Version stored data and provide a safe migration/reset strategy. Do not delete existing user data on application startup.

## Service worker and cache rules

- Cache the app shell and required local assets.
- Cache only resources that are safe and useful offline.
- Avoid caching sensitive or user-specific network responses.
- Provide a visible, non-intrusive offline/online status when useful, but do not imply that uncached features work offline.
- Handle service-worker updates without corrupting an active conversation.
- Verify that a fresh installed build can launch with the network disabled.
- Check that the service worker actually controls the page after installation.

## Measure rather than guess

Report actual measurements available from the build and browser:

- Production bundle size (including compressed size when available).
- Knowledge/translation/quiz content size.
- Initial load/build output.
- Chat response time for representative inputs.
- Search latency for the curated dataset.
- Offline test results.
- Browser storage behavior where practical.

Do not invent memory usage or performance measurements that cannot be collected reliably. If a metric cannot be measured in the available environment, mark it unavailable.

---

# 10. TECHNICAL STACK AND ARCHITECTURE

## Preferred stack, subject to repository inspection

- React.
- Vite.
- TypeScript.
- Tailwind CSS, if already present or easy to integrate without disrupting the project.
- Lucide React for icons.
- Vite PWA plugin for offline installation.
- IndexedDB, optionally through Dexie.js.
- Fuse.js or lightweight local search.
- i18next / react-i18next for localization if appropriate.

Do not install every listed package automatically. Inspect the current dependencies and justify each addition. Native browser APIs or existing project utilities may be sufficient.

## Suggested architecture boundaries

Adapt this structure to the actual repository; do not force a restructure if a good structure already exists.

```text
src/
  app/                  # App shell, routes or top-level composition
  components/           # Reusable UI components
  features/
    chat/               # Chat view, message list, composer
    evolution/          # Generation state, transitions, capability display
    quiz/               # Reusable quiz flow
    integration/        # postMessage protocol, validation, dev simulator
  engines/
    types.ts            # Shared engine and response contracts
    generation1.ts      # Rule-based engine
    generation2.ts      # Intent/template engine
    generation3.ts      # Retrieval-based engine
    generation4.ts      # Deterministic workflow planner
    generation5.ts      # Fact/speculation synthesis
    registry.ts         # Engine selection by unlocked generation
  knowledge/
    schema.ts           # Knowledge entry types and validation
    data/               # Curated local entries
    search.ts           # Search/ranking service
    relations.ts        # Related-entry resolution
  data/
    quizzes/            # Local quiz data
    translations/       # UI and content translations
  i18n/                 # Locale setup, direction handling, fallback rules
  storage/              # IndexedDB schema, persistence, migrations
  pwa/                  # Offline/update handling if needed
  styles/               # Tokens, themes, RTL helpers
  utils/                # Small shared utilities
```

## Separation of concerns

- UI components render state and forward user actions.
- Engines produce typed responses and do not manipulate React components.
- Knowledge retrieval is independent of the chat UI.
- Integration code validates messages before changing progression state.
- Persistence is accessed through a small service/repository layer.
- Quiz content is data-driven.
- Translation files contain language strings, not duplicated application logic.
- Generation themes are driven by a central configuration, not scattered conditional styling.

Avoid premature abstractions. If a module has only one simple use, keep it simple.

---

# 11. VISUAL IDENTITY AND DESIGN SYSTEM

The interface should combine:

- Minimalist and professional design.
- Modern, restrained futuristic details.
- A sense of exploration and immersion.
- Clear hierarchy and highly readable content.

Do not make it look like a generic chatbot template.

## Core color palette

| Color | Hex | Purpose |
|---|---|---|
| Deep Navy | `#101D3A` | Main brand and dark backgrounds |
| Golden Yellow | `#EAC531` | Highlights, active states, important actions |
| White | `#FFFFFF` | Cards and light surfaces |
| Light Grey | `#F4F6FA` | Light backgrounds |
| Secondary Blue | `#243B63` | Panels and secondary surfaces |
| Slate Grey | `#64748B` | Secondary text |
| Electric Blue | `#4F8CFF` | Selected highlights and interactive details |

Navy is the dominant brand color. Use gold deliberately rather than everywhere. Maintain sufficient contrast and do not rely on color alone to communicate status.

## Shared design language

- Strong typography and consistent spacing.
- Rounded cards and buttons with restrained radii.
- Subtle borders and shadows.
- Smooth, meaningful transitions.
- Clear message hierarchy and readable chat bubbles.
- Responsive layouts for narrow screens.
- Clear focus states and touch targets.
- Minimal visual clutter and no excessive neon/glow effects.
- No remote-only assets required for offline operation.

## Generation-specific visual identities

**Generation 1 — 2006:** restrained terminal aesthetic, monospace details, compact panels, subtle amber/green accents. Keep text highly readable.

**Generation 2 — 2013–2020:** clean digital assistant interface, structured sections, blue accents, clear status indicators.

**Generation 3 — 2021–2026:** refined modern conversation layout, balanced white/navy surfaces, strong typography, evidence/source presentation.

**Generation 4 — 2027–2035:** advanced workspace, connected topic cards, workflow steps, visual planning panels.

**Generation 5 — 2036–2046:** experimental but elegant interface, abstract visual elements, clear fact-versus-speculation separation.

The five generations must feel meaningfully different, not just recolored. However, preserve recognizable EVOLVE branding, navigation, usability, and accessibility across all generations.

## Visual transition rules

- Animate only meaningful state changes.
- Prefer CSS transitions and small effects.
- Keep animations short and non-blocking.
- Respect `prefers-reduced-motion`.
- Ensure the chat remains usable while a transition is happening.
- Avoid long intro animations that delay the visitor's first interaction.

---

# 12. ACCESSIBILITY, RESPONSIVENESS, AND ROBUSTNESS

Support desktop, laptop, tablet, and smartphone layouts.

Minimum requirements:

- Semantic HTML and correct heading hierarchy.
- Keyboard navigation for chat, language switcher, quiz, and controls.
- Visible focus indicators.
- Accessible labels and appropriate ARIA only where needed.
- Sufficient text/background contrast.
- Readable font sizes and line lengths.
- Reduced-motion support.
- Correct RTL behavior.
- Touch-friendly controls.
- Clear loading, empty, offline, and error states.
- No functionality available only through hover.
- Chat updates should be announced accessibly without repeatedly reading the entire conversation.
- Do not steal focus when a new response arrives.

Test at least one narrow mobile viewport and one desktop viewport. Fix horizontal overflow and clipped chat content.

Do not add voice AI or voice interaction features.

---

# 13. TESTING AND ACCEPTANCE CRITERIA

Build a small, repeatable test set. Use the existing test framework if one is present. Do not add a large test stack just for the MVP.

## Core functional checks

- The app starts using the repository's documented command.
- A visitor can send a message and receive a response.
- Empty messages are rejected or ignored safely.
- Each of the five generation engines can be exercised.
- The same test prompt demonstrates a meaningful behavioral difference between generations.
- Generation 3 cites the local knowledge entry it used.
- Unsupported factual questions produce a limitation rather than an invented answer.
- Generation 4 shows a real implemented multi-step workflow.
- Generation 5 visibly separates verified facts and speculation.
- A generation unlock preserves the conversation and does not rewrite old responses.
- A duplicate progress message does not trigger a second transition.
- A stale/out-of-order progress message is ignored.
- Unknown game IDs do not unlock a generation.
- The dev simulator is absent/unusable in production builds.
- Quiz scoring and feedback work.
- Language switching preserves conversation state.
- Arabic layout is actually RTL.
- Missing Hassaniya content is disclosed rather than silently misrepresented.

## Security/integration checks

Test at least:

- Accepted message from an explicitly allowed origin and expected parent source.
- Rejected message from an unlisted origin.
- Rejected message from an unexpected source.
- Rejected malformed payload.
- Rejected unsupported protocol version.
- Duplicate event ID.
- Lower/equal sequence number.
- Unknown game ID.
- Missing origin configuration fails closed.

## Offline checks

1. Install/open the app once while online.
2. Wait until the service worker controls the page and required assets are cached.
3. Disable the network in browser developer tools or use an equivalent reliable offline test.
4. Reload the app.
5. Confirm the app shell opens.
6. Send a chat message in each locally supported engine.
7. Search and open a knowledge entry.
8. Complete a quiz.
9. Switch language and confirm the bundled translations load.
10. Reload again and confirm conversation persistence.
11. Record anything that fails or still needs a network connection.

Do not mark offline support complete based only on the presence of a PWA manifest or an “offline” label.

## Final acceptance definition

The MVP is ready to demonstrate when:

- The core experience runs reliably.
- The five engines have distinct, testable behavior.
- Museum progress can unlock generations through a validated configurable protocol.
- Conversation continuity is preserved.
- The curated knowledge base is locally available and its claims are traceable.
- Core functionality survives a real offline reload after installation.
- The interface works on desktop and mobile and handles RTL.
- Known limitations are documented honestly.

---

# 14. DEVELOPMENT PLAN — APPROXIMATELY 15 HOURS

Use this as a risk-managed budget, not a reason to spend the full allocation on low-priority polish. Reallocate time when repository inspection reveals existing functionality that can be reused.

| Phase | Budget | Required outcome |
|---|---:|---|
| Repository inspection and plan | 45 min | Understand current stack, scripts, structure, risks; present plan and wait for approval |
| Foundation and visual shell | 1 h | App runs; shared layout, design tokens, responsive shell |
| Chat and engines 1–2 | 2 h 30 min | Working conversation, engine interface, deterministic engines |
| Knowledge base and engine 3 | 2 h | Curated records, local search, grounded answers and citations |
| Conversation continuity and engines 4–5 | 1 h | Persistent history, workflow planner, fact/speculation output |
| Museum integration | 1 h | Versioned validator, progress mapping, deduplication, dev simulator |
| Generation visuals and transition | 1 h 30 min | Meaningful visual differences and non-blocking evolution moment |
| Localization and RTL | 1 h 30 min | English/French/Arabic UI, RTL, scoped reviewed Hassaniya content |
| Mini quizzes | 1 h | Reusable three-question quiz flow with local content |
| PWA and offline validation | 1 h 30 min | Installability, service-worker cache, offline reload and functional checks |
| Final QA and documentation | 1 h 15 min | Build/test, fix critical bugs, setup/integration/offline docs, known limitations |
| **Total** | **15 h** | **Working demonstrable MVP** |

## Time-control rules

- Reassess scope after each phase.
- If behind schedule, reduce data volume, animation complexity, or quiz polish—not data integrity, progress validation, or the core chat.
- Keep the knowledge dataset small and verified.
- Build localization foundations early enough that RTL and layout issues are not postponed until the final hour.
- Do not begin optional model inference or advanced search until every MVP acceptance criterion is met.
- Reserve the final QA/documentation phase; do not spend it on decorative redesign.

## Recommended fallback cuts

If time runs short, cut in this order:

1. Advanced animation and decorative effects.
2. Extra knowledge entries beyond the curated demo set.
3. Complex graph visualizations for related discoveries.
4. Nonessential quiz animations or retry features.
5. Advanced fuzzy-search tuning.

Do **not** cut:

- Working chat.
- Five distinguishable response behaviors.
- Conversation continuity.
- Parent-origin and payload validation.
- Honest factual/speculative labeling.
- A genuine offline test.

If full Hassaniya coverage is not achievable, ship a small reviewed phrase/content set and disclose its limited scope. Do not claim complete Hassaniya support.

---

# 15. DOCUMENTATION AND PROJECT HYGIENE

Create or update documentation only after approval and implementation. Match the repository's conventions.

The final documentation should explain:

1. Project purpose and feature overview.
2. Prerequisites and exact local setup commands.
3. How to run and build the project.
4. How each response engine works—and what it does not do.
5. How to add a verified knowledge entry and its sources.
6. How to add or review translations, including Hassaniya.
7. How to add/edit quizzes.
8. How to configure game IDs and generation mapping.
9. The `postMessage` protocol and parent integration example.
10. How to embed the app in an iframe and configure allowed origins.
11. How to use the development simulator.
12. How to install and test offline behavior.
13. Known limitations and unimplemented features.

Additional rules:

- Provide `.env.example` only if environment variables are actually needed.
- Never commit real secrets or private origin details.
- Keep configuration explicit and documented.
- Avoid dead code, unused dependencies, and placeholder buttons that appear functional.
- Do not leave fake statistics, invented source links, or unimplemented “AI” claims in the UI.
- Keep the README commands consistent with the actual package scripts.

---

# 16. FIRST TASK — INSPECT AND PLAN ONLY; DO NOT CODE

This is your immediate task. **Do not create or modify any file. Do not install dependencies. Do not start implementation.**

Inspect the current repository using read-only operations and answer the following:

1. What framework, build tool, language, package manager, and project structure are already present?
2. Which dependencies are already installed, and which are genuinely needed for this project?
3. What commands/scripts exist for development, build, lint, type-check, and tests?
4. Which existing files or components can be reused?
5. Are there architectural, dependency, compatibility, or configuration problems that should be addressed first?
6. Does the preferred stack fit the current repository? Recommend retaining or changing only what is justified by evidence from the repository.
7. Propose a practical architecture and folder structure adapted to the actual project—not a generic replacement structure.
8. Explain how the five engines will differ and share a common contract.
9. Explain how conversation history, generation labels, persistence, and “revisit your first question” will work.
10. Propose the museum-to-EVOLVE protocol, including exact-origin validation, schema validation, game mapping, event deduplication, and stale-event handling.
11. Explain the offline strategy and identify any repository-specific risks.
12. Explain the English, French, Arabic/RTL, and limited reviewed Hassaniya strategy.
13. Identify the minimum curated knowledge and quiz data needed for a convincing demo.
14. Identify the main risks to the 15-hour deadline and rank them by severity.
15. Present an implementation sequence with small phases, estimated time, and a testable outcome for each phase.
16. State what should be simplified or postponed if time runs short.

## Required format for your first response

Use these headings:

1. **Repository findings** — facts observed in the actual repository; include relevant paths and scripts.
2. **Risks and unknowns** — separate confirmed issues from assumptions and information not yet supplied by the museum team.
3. **Recommended architecture** — explain data flow and module responsibilities.
4. **Five-engine design** — concise comparison of methods, behavior, and honest capability labels.
5. **Conversation and progression flow** — explain continuity and how validated museum progress changes the active engine.
6. **Integration contract** — show the proposed message schema and validation rules.
7. **Offline and localization plan** — include the RTL and Hassaniya limitations.
8. **15-hour implementation roadmap** — phases, budgets, deliverables, and acceptance checks.
9. **Questions/blockers requiring decisions** — ask only for information that is genuinely necessary; use clearly marked placeholders for details that can be configured later.
10. **Approval checkpoint** — state exactly what you propose to implement first.

Distinguish clearly between:

- **Observed:** directly confirmed by inspecting files or command output.
- **Recommended:** your proposed design choice.
- **Assumption / unknown:** not confirmed yet.

Do not claim you inspected a file you did not open. Do not invent package scripts, dependencies, project structure, test results, or museum requirements.

**Then stop. Wait for explicit approval before making any code or file changes.**

---

# PRODUCT NORTH STAR

EVOLVE is not another generic chatbot. It is one persistent interactive intelligence whose behavior, methods, explanations, and interface evolve as the visitor progresses through the museum.

It should teach real discoveries, demonstrate the changing approaches used in AI, make uncertainty visible, and remain useful without an Internet connection.

**EVOLVE — One journey. Five generations. An evolving intelligence.**
