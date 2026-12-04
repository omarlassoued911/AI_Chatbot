# Chat Conversation Expand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an accessible Expand/Collapse control to the conversation panel and make the whole layout respond to its container width so EVOLVE is ready to live in a small floating widget.

**Architecture:** The app shell becomes a CSS container. Layout breakpoints move from viewport media queries to container queries. `App.tsx` owns the expanded state and reflows the main grid; `ChatPanel.tsx` renders the toggle and exposes `aria-expanded`; `index.css` owns the two height custom properties and the reduced-motion-aware height transition. No engine, storage, composer, or message-rule changes.

**Tech Stack:** React 19, TypeScript, Tailwind CSS 4, Vite 8, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-05-chat-conversation-expand-design.md`

## Global Constraints

- Keep the existing palette, including gold `#EAC531` and navy `#101d3a`.
- Do not change AI engines, storage, composer behavior, or message-generation rules.
- Do not implement the museum widget or its host page.
- All four locales must carry both new labels; Arabic and Hassaniya are RTL.
- The expanded panel must never overflow a host-provided container: use `max-height: 100%` and keep the message list scrollable.
- Height transitions only under `prefers-reduced-motion: no-preference`.

## Review Focus

- A container shorter than `22rem`: the panel's `min-h-[22rem]` is the floor; a host must give at least that much height or let the shell scroll. Test at 360×600.
- A container narrower than `20rem`: header actions and composer must stack without horizontal overflow. Test at 320px wide.
- RTL layout: the new button and the sidebar must not overlap or clip in Arabic/Hassaniya. Test Arabic.
- Expanded state in a narrow container: the sidebar moves below, the page scrolls, no horizontal overflow. Test at 390px wide.
- Reduced motion: toggling must not animate height. Test with `prefers-reduced-motion: reduce`.

---

### Task 1: Localized Expand/Collapse copy

**Files:**
- Modify: `src/i18n/ui.ts`
- Test: `src/i18n/i18n.test.ts`

**Interfaces:**
- Consumes: existing `UiCopy`, `t(locale, key)`.
- Produces: `expandConversation` and `collapseConversation` keys on `UiCopy` and every locale object.

- [ ] **Step 1: Write the failing test**

Add to `src/i18n/i18n.test.ts`:

```ts
describe("conversation expand copy", () => {
  it("has Expand and Collapse in every locale and keeps Hassaniya distinct", () => {
    for (const locale of ["en", "fr", "ar", "mey"] as const) {
      expect(t(locale, "expandConversation").trim()).not.toBe("");
      expect(t(locale, "collapseConversation").trim()).not.toBe("");
    }
    expect(t("mey", "expandConversation")).not.toBe(t("ar", "expandConversation"));
    expect(t("mey", "collapseConversation")).not.toBe(t("ar", "collapseConversation"));
  });
});
```

- [ ] **Step 2: Run the test and verify it fails**

Run: `npm test -- src/i18n/i18n.test.ts`
Expected: FAIL because `expandConversation` is not a `UiCopy` key.

- [ ] **Step 3: Add the keys**

Add to the `UiCopy` interface after `newConversation`:

```ts
  expandConversation: string;
  collapseConversation: string;
```

Add to each locale object after `newConversation`:

```ts
  // en
  expandConversation: "Expand",
  collapseConversation: "Collapse",
  // fr
  expandConversation: "Agrandir",
  collapseConversation: "Réduire",
  // ar
  expandConversation: "توسيع",
  collapseConversation: "تصغير",
  // mey
  expandConversation: "كبّر",
  collapseConversation: "صغّر",
```

- [ ] **Step 4: Run the test and verify it passes**

Run: `npm test -- src/i18n/i18n.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/i18n/ui.ts src/i18n/i18n.test.ts
git commit -m "feat(i18n): add expand and collapse conversation labels"
```

---

### Task 2: Container-aware shell and grid

**Files:**
- Modify: `src/app/App.tsx`

**Interfaces:**
- Consumes: existing `ChatPanel`, `GenerationId`.
- Produces: `ChatPanel` receives `expanded: boolean` and `onToggleExpanded: () => void` in Task 3.

- [ ] **Step 1: Add the shell container and expanded state**

In `App.tsx`:
- Add `const [chatExpanded, setChatExpanded] = useState(false);`.
- Change the root `div` to `className="evolve-shell @container flex min-h-full flex-col bg-cloud text-navy"`.
- Change `main` to include `min-h-0` and the conditional grid:

```tsx
const gridColumns =
  chatExpanded && !quizGeneration
    ? "grid-cols-1"
    : "@min-[64rem]:grid-cols-[minmax(0,1fr)_19rem]";

<main className={`mx-auto grid w-full max-w-6xl min-h-0 flex-1 items-start gap-4 px-4 py-4 @min-[40rem]:px-6 @min-[64rem]:py-6 ${gridColumns}`}>
```

- Convert `sm:` on the header container to `@min-[40rem]:`.
- Pass `expanded={chatExpanded}` and `onToggleExpanded={() => setChatExpanded((value) => !value)}` to `ChatPanel`.

- [ ] **Step 2: Verify typecheck fails on the new props**

Run: `npm run typecheck`
Expected: FAIL because `ChatPanel` does not accept `expanded` / `onToggleExpanded` yet.

- [ ] **Step 3: Commit after Task 3 passes** (this task and Task 3 share a typecheck gate).

---

### Task 3: Expand/Collapse control and container-aware panel

**Files:**
- Modify: `src/features/chat/ChatPanel.tsx`
- Modify: `src/features/quiz/QuizPanel.tsx`
- Modify: `src/features/progress/EvolutionNotice.tsx`

**Interfaces:**
- Consumes: `expandConversation`, `collapseConversation` from Task 1; `expanded`, `onToggleExpanded` from Task 2.
- Produces: the section carries `data-expanded="true|false"` and the button carries `aria-expanded` / `aria-controls="conversation"`.

- [ ] **Step 1: Add the props**

```tsx
interface ChatPanelProps {
  // existing fields...
  expanded: boolean;
  onToggleExpanded: () => void;
}
```

Destructure `expanded` and `onToggleExpanded`.

- [ ] **Step 2: Remove the hardcoded height and add the data attribute**

On the section:
- Remove `h-[min(44rem,70vh)]`.
- Keep `min-h-[22rem] min-w-0 ... overflow-hidden`.
- Add `data-expanded={expanded ? "true" : "false"}`.

- [ ] **Step 3: Add the button**

In the header action row, before the revisit/new-conversation buttons, add a secondary button styled like "New conversation" (including the `workspace` variant):

```tsx
<button
  type="button"
  aria-expanded={expanded}
  aria-controls="conversation"
  className={/* same style as New conversation */}
  onClick={onToggleExpanded}
>
  {expanded ? t(locale, "collapseConversation") : t(locale, "expandConversation")}
</button>
```

- [ ] **Step 4: Convert viewport variants**

In `ChatPanel.tsx`, replace `sm:` with `@min-[40rem]:` on the header, message list, composer, and composer footer. Replace `sm:grid-cols-2` on topic cards with `@min-[40rem]:grid-cols-2`.

In `QuizPanel.tsx`, replace `sm:p-5` and `sm:flex-row` with `@min-[40rem]:` equivalents.

In `EvolutionNotice.tsx`, replace `sm:px-6` with `@min-[40rem]:px-6`.

- [ ] **Step 5: Run typecheck and lint**

Run: `npm run typecheck`
Expected: PASS.
Run: `npm run lint`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/app/App.tsx src/features/chat/ChatPanel.tsx src/features/quiz/QuizPanel.tsx src/features/progress/EvolutionNotice.tsx
git commit -m "feat(chat): add expand toggle and container-aware layout"
```

---

### Task 4: Height properties and reduced-motion transition

**Files:**
- Modify: `src/index.css`

**Interfaces:**
- Consumes: `.evolve-shell` and `#conversation[data-expanded]` from Tasks 2 and 3.
- Produces: `--evolve-chat-compact-height`, `--evolve-chat-expanded-height`.

- [ ] **Step 1: Add the height contract**

Add near the top of `src/index.css`:

```css
.evolve-shell {
  --evolve-chat-compact-height: min(46rem, 74vh);
  --evolve-chat-expanded-height: min(60rem, calc(100vh - 6rem));
}

@supports (height: 100svh) {
  .evolve-shell {
    --evolve-chat-compact-height: min(46rem, 74svh);
    --evolve-chat-expanded-height: min(60rem, calc(100svh - 6rem));
  }
}

#conversation {
  height: var(--evolve-chat-compact-height);
  max-height: 100%;
}

#conversation[data-expanded="true"] {
  height: var(--evolve-chat-expanded-height);
}
```

- [ ] **Step 2: Add the height transition**

In the existing `@media (prefers-reduced-motion: no-preference)` block, add `height 300ms ease` to the `#conversation` transition list.

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/index.css
git commit -m "feat(chat): size conversation panel from container-aware height vars"
```

---

### Task 5: Verification

- [ ] **Step 1:** `npm run typecheck`
- [ ] **Step 2:** `npm test`
- [ ] **Step 3:** `npm run lint`
- [ ] **Step 4:** `npm run build`
- [ ] **Step 5:** Browser: 1280×720 compact and expanded screenshots; measure panel, message list, sidebar position; check `aria-expanded`.
- [ ] **Step 6:** Browser: set the shell width to ≈480px while the browser stays wide; confirm the grid stacks and the sidebar moves below.
- [ ] **Step 7:** Browser: 390px viewport; compact and expanded.
- [ ] **Step 8:** Browser: Arabic locale; confirm RTL and the new button.
- [ ] **Step 9:** Browser: keyboard Tab/Enter toggles and focus stays on the button.
- [ ] **Step 10:** Browser: emulate `prefers-reduced-motion: reduce`; confirm no height transition.
- [ ] **Step 11:** Commit any fixes.
