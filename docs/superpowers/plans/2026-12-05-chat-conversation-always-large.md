# Chat conversation always-large implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the Expand/Collapse control and keep the conversation at the previously expanded reading height at all times, with the Generations sidebar beside the chat on wide containers.

**Architecture:** `App.tsx` stops owning an expanded state and always uses the container-aware two-column grid. `ChatPanel.tsx` drops the toggle and its expand-only scroll behavior. `index.css` replaces the compact/expanded height pair with one always-large height and removes the expand-specific rules. The existing container queries and small-frame shell behavior stay.

**Tech Stack:** React 19, TypeScript, Tailwind CSS 4, Vite 8, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-05-chat-conversation-size-design.md`

## Global Constraints

- Keep the existing palette, including gold `#EAC531` and navy `#101d3a`.
- Do not change AI engines, storage, composer behavior, or message-generation rules.
- Do not implement the museum widget or its host page.
- All four locales must keep working; no new copy is added.
- The conversation height is `min(60rem, calc(100vh - 6rem))`, with `svh` progressive enhancement.
- The expanded panel must never overflow a host-provided container: keep `max-height: 100%` and the scrollable message list.
- No height transition is needed because the height no longer changes.
- Small containers keep the shell capped at `100svh` and scroll `main` internally.

## Review Focus

- No `button[aria-expanded]` remains in the conversation header; the header only shows the existing actions.
- Removing the required `ChatPanel` props must fail typecheck until both `App.tsx` and `ChatPanel.tsx` are updated.
- At 1280×720 the panel is 624px tall, the list is about 316px, and the sidebar stays beside the chat.
- At 418×598 and 318×598 the shell stays inside the frame and there is no horizontal overflow.
- Arabic and Hassaniya remain RTL with no overflow; the existing labels are unchanged.

---

### Task 1: Remove the expand state and control

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `src/features/chat/ChatPanel.tsx`

**Interfaces:**
- Consumes: the existing `ChatPanel`, container query classes, and `chatExpanded` state.
- Produces: `ChatPanel` no longer accepts `expanded` or `onToggleExpanded`; the shell no longer carries `data-chat-expanded`; `main` always uses the two-column container grid.

- [x] **Step 1: Remove the state and props from `App.tsx`**

In `src/app/App.tsx`:
- Delete `const [chatExpanded, setChatExpanded] = useState(false);`.
- Delete the `gridColumns` constant.
- Remove `data-chat-expanded={...}` from the shell `div`.
- Remove `expanded={chatExpanded}` and `onToggleExpanded={...}` from the `ChatPanel` call.
- Set `main` to:

```tsx
<main className="mx-auto grid w-full max-w-6xl min-h-0 flex-1 items-start gap-4 px-4 py-4 @min-[40rem]:px-6 @min-[64rem]:py-6 @min-[64rem]:grid-cols-[minmax(0,1fr)_19rem]">
```

- [x] **Step 2: Run typecheck to verify the missing props fail**

Run: `npm run typecheck`
Expected: FAIL because `ChatPanel` still requires `expanded` and `onToggleExpanded`.

- [x] **Step 3: Remove the expand UI from `ChatPanel.tsx`**

In `src/features/chat/ChatPanel.tsx`:
- Remove `expanded` and `onToggleExpanded` from `ChatPanelProps` and the destructuring.
- Remove `const sectionRef = useRef<HTMLElement>(null);`.
- Remove the `useEffect` that calls `sectionRef.current?.scrollIntoView(...)`.
- On the section, remove `ref={sectionRef}`, `data-expanded={...}`, and `scroll-mt-4`.
- Delete the entire Expand/Collapse `<button>` block from the header action row.

- [x] **Step 4: Run typecheck and lint**

Run: `npm run typecheck`
Expected: PASS.
Run: `npm run lint`
Expected: PASS.

- [x] **Step 5: Verify the control is gone**

Run the browser check at `http://127.0.0.1:5173/` and confirm:
- `document.querySelector("#conversation button[aria-expanded]")` is `null`.
- The header still has `New conversation` and, when applicable, `Revisit`.
- The panel height is unchanged by clicking anything.

- [x] **Step 6: Commit**

```bash
git add src/app/App.tsx src/features/chat/ChatPanel.tsx
git commit -m "refactor(chat): remove expand toggle from conversation"
```

---

### Task 2: Remove the expand/collapse copy and its test

**Files:**
- Modify: `src/i18n/ui.ts`
- Modify: `src/i18n/i18n.test.ts`

**Interfaces:**
- Consumes: the existing `UiCopy` interface and locale objects.
- Produces: `expandConversation` and `collapseConversation` no longer exist in any locale; the dedicated copy test is removed.

- [x] **Step 1: Remove the keys from `UiCopy` and every locale**

In `src/i18n/ui.ts`:
- Remove `expandConversation: string;` and `collapseConversation: string;` from `UiCopy`.
- Remove the matching properties from the `en`, `fr`, `ar`, and `mey` objects.

- [x] **Step 2: Remove the dedicated test**

In `src/i18n/i18n.test.ts`, delete the `describe("conversation expand copy", ...)` block.

- [x] **Step 3: Run the i18n test**

Run: `npm test -- src/i18n/i18n.test.ts`
Expected: PASS. The remaining locale parity checks still pass.

- [x] **Step 4: Commit**

```bash
git add src/i18n/ui.ts src/i18n/i18n.test.ts
git commit -m "refactor(i18n): remove expand and collapse conversation labels"
```

---

### Task 3: Make the conversation always large in CSS

**Files:**
- Modify: `src/index.css`

**Interfaces:**
- Consumes: `.evolve-shell`, `#conversation`, and the small-container `@container` block.
- Produces: one `--evolve-chat-height` custom property and a fixed large `#conversation` height.

- [x] **Step 1: Replace the two height properties with one**

In `src/index.css`, replace the `.evolve-shell` and `@supports` blocks with:

```css
.evolve-shell {
  --evolve-chat-height: min(60rem, calc(100vh - 6rem));
}

@supports (height: 100svh) {
  .evolve-shell {
    --evolve-chat-height: min(60rem, calc(100svh - 6rem));
  }
}
```

Replace the `#conversation` height rule with:

```css
#conversation {
  height: var(--evolve-chat-height);
  max-height: 100%;
}
```

- [x] **Step 2: Remove the expanded-state rule**

Delete:

```css
#conversation[data-expanded="true"] {
  height: var(--evolve-chat-expanded-height);
}
```

- [x] **Step 3: Remove the height transition**

In the `@media (prefers-reduced-motion: no-preference)` block, remove `height 300ms ease` from the `#conversation` transition list. Keep the background, border, and shadow transitions.

- [x] **Step 4: Simplify the small-container block**

Keep:

```css
@container (max-width: 39.999rem) {
  .evolve-shell {
    max-height: 100vh;
    max-height: 100svh;
    overflow: hidden;
  }

  .evolve-shell > main {
    overflow-y: auto;
  }
}
```

Remove the `--evolve-chat-expanded-height` override and the
`.evolve-shell[data-chat-expanded="true"] > header { display: none; }` rule.

- [x] **Step 5: Run build**

Run: `npm run build`
Expected: PASS. The compiled CSS contains `--evolve-chat-height`, not `--evolve-chat-expanded-height`.

- [x] **Step 6: Commit**

```bash
git add src/index.css
git commit -m "refactor(chat): keep conversation at reading height"
```

---

### Task 4: Verify and update the documentation

**Files:**
- Modify: `docs/superpowers/specs/2026-12-05-chat-conversation-size-design.md`
- Modify: `docs/superpowers/plans/2026-12-05-chat-conversation-always-large.md`

**Interfaces:**
- Consumes: the final implementation from Tasks 1–3.
- Produces: the approved always-large design and a matching plan; verification evidence and screenshots.

- [x] **Step 1: Run the full suite**

Run: `npm run typecheck`
Expected: PASS.
Run: `npm test`
Expected: PASS.
Run: `npm run lint`
Expected: PASS.
Run: `npm run build`
Expected: PASS.

- [x] **Step 2: Browser verification at 1280×720**

Confirm:
- Panel height is 624px.
- Message list is about 316px.
- `#conversation button[aria-expanded]` is absent.
- The Generations sidebar is beside the chat.
- The page scrolls to the composer.

- [x] **Step 3: Browser verification at 390×844 and in the widget frame**

At 390×844:
- Panel height is 748px.
- The sidebar is below the chat.
- No horizontal overflow.

In the simulator at 418×598 and 318×598:
- The shell stays inside the frame.
- `main` scrolls internally.
- No horizontal overflow.

- [x] **Step 4: Locale and reduced-motion checks**

- Arabic and Hassaniya stay RTL with no overflow.
- The existing language labels and controls are unchanged.
- With `prefers-reduced-motion: reduce`, there is no height transition.

- [x] **Step 5: Capture before/after screenshots**

Save the current button version and the always-large version at 1280×720, plus the narrow and widget states.

- [x] **Step 6: Commit the documentation**

```bash
git add docs/superpowers/specs/2026-12-05-chat-conversation-size-design.md docs/superpowers/plans/2026-12-05-chat-conversation-always-large.md
git commit -m "docs: document always-large conversation layout"
```

---

## Execution results

- `npm run typecheck` — pass.
- `npm test` — 17 files, 129 tests pass (one expand-copy test removed with the control).
- `npm run lint` — pass.
- `npm run build` — pass; only the pre-existing chunk-size warning.

Measured in Chromium:

- 1280×720: panel 624px, list 316px, sidebar beside (784 + 304px grid), no
  horizontal overflow, no `button[aria-expanded]`.
- 390×844: panel 748px, list 324px, sidebar below, shell capped at 844px,
  `main` scrolls, no horizontal overflow.
- Widget 418×598: panel 500px, list 132px, shell 596px, `main` scrolls, no
  horizontal overflow.
- Widget 318×598: panel 500px, list 76px, shell 596px, `main` scrolls, no
  horizontal overflow.
- French, Arabic, and Hassaniya: correct labels and direction; Arabic and
  Hassaniya RTL with no horizontal overflow.
- Reduced motion: `transition-duration: 0s`; no height transition exists even
  with motion allowed.

Screenshots are in `C:\Users\Omar\AppData\Local\Temp\opencode\` with the
`evolve-always-large-` prefix.

## Final review fix

The whole-branch review found one Important gap: the host clamp was width-gated,
so a wide, short host (a 400px-high shell at 1280px wide, or an 800×400 iframe)
let the panel and sidebar overflow the host box instead of scrolling.

Fix:

- `.evolve-shell` now has `overflow: hidden` and `.evolve-shell > main` has
  `overflow-y: auto` at every width. A host-provided shell height is respected;
  `main` scrolls.
- Added `@media (max-height: 40rem)` to cap the shell at `100svh` for short,
  wide frames. The existing width container query still caps narrow frames.
- Added `src/app/layout.test.ts` with two contract tests: the base
  overflow/main-scroll pair, and the short-viewport clamp.

RED → GREEN: the new tests failed before the CSS change and passed after it.
Full suite: 17 files, 131 tests pass. Browser re-verification:

- 1280×720 unchanged: panel 624px, list 316px, sidebar beside, page scrolls
  104px to the composer, `main` does not scroll internally.
- 1280×600: shell 600px, `main` scrolls, document stays 600px.
- 800×400 iframe: shell 398px, `main` scrolls, iframe document stays 398px.
- Host sets the shell to 400px at 1280 wide: shell 400px, `main` scrolls,
  page document stays 900px.
- 418×598 and 318×598 widgets unchanged.

Screenshots: `evolve-fix-1280x600.png`, `evolve-fix-wide-short-host.png`,
`evolve-fix-widget-800x400.png`.
