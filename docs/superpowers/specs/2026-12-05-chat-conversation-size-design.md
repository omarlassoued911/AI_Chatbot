# Chat conversation expand — design

Date: 2026-12-05
Status: approved
Branch: `fix/chat-conversation-size`

## Intent

The conversation panel is too short to show a whole reply. At a 1280×720
viewport it is 504px tall; the header takes 81px and the composer takes 225px,
leaving only 196px for messages. The user wants the block to become bigger on
demand, pushing the surrounding layout, and wants the result to look
professional and clean.

EVOLVE also has to be ready to live inside a small floating widget in the
museum site. The current work is standalone only; the integration itself is out
of scope, but the layout must not assume it owns the whole browser window.

## Chosen approach

**B — explicit Expand / Collapse button.** A control in the conversation header
toggles a larger focus state. It is predictable, accessible, and does not reflow
the page just because the composer received focus.

Alternatives considered:

- **A — grow on focus.** Matches "click to chat" literally, but the page jumps
  as soon as the composer is focused. Rejected for that unpredictability.
- **C — only increase the fixed height.** Simplest, but it does not give the
  user a way to reclaim the page when they are not chatting.

## Goals

- The default panel is slightly taller than today.
- One click expands the conversation to near the available height.
- On wide containers the Generations sidebar drops below the conversation so the
  chat gets the full width; on narrow containers the existing stacked layout
  already pushes it down.
- The expanded state is easy to reverse and clearly labelled.
- The layout responds to its own container width, not only the browser window.
- A host can embed the app in a small frame and clamp the panel to that frame.

## Non-goals

- No modal/overlay, no focus trap, no fullscreen API.
- No change to the conversation engine, storage, composer, or message rules.
- No implementation of the museum widget or its host page.
- No unrelated visual redesign.

## Container-aware embedding contract

The app shell becomes the layout container:

- `App.tsx` adds `@container` to the shell, so every responsive variant inside
  it answers the shell's width. A 480px-wide widget stacks the layout even on a
  1600px browser window.
- Existing `sm:` / `lg:` layout variants in `App.tsx`, `ChatPanel.tsx`,
  `QuizPanel.tsx`, and `EvolutionNotice.tsx` become container variants
  (`@min-[40rem]:` and `@min-[64rem]:`) so they follow the container.
- The main grid uses `@min-[64rem]:grid-cols-[minmax(0,1fr)_19rem]`; below that
  it is one column. The expanded state forces one column so the sidebar moves
  below the chat.
- `main` gets `min-h-0` so a host that gives the shell a definite height lets
  the panel clamp instead of overflowing the parent.
- The shell no longer uses `min-h-svh`; standalone height still comes from
  `#root { min-height: 100svh }`. A host can size the shell directly.

### Small containers (widget frame)

A narrow container must behave like a widget, not like a page that grows past
its frame. Below `40rem` the shell switches to a frame-sized mode:

- `.evolve-shell` is capped at `100svh` and scrolls `main` internally, so the
  host page does not grow when the chat is taller than the frame.
- The site header becomes a compact row: the tagline is hidden below `40rem`
  and the logo, language selector, and connection status stay visible.
- While the conversation is expanded, the site header is hidden entirely so
  the chat can use the frame height. Collapsing restores it.
- The expanded height cap becomes `min(60rem, calc(100svh - 2rem))` in this
  mode, matching the space actually available inside the frame.
- The composer footer switches to a row at `26rem` so the status text and Send
  button do not stack in a 390–420px widget.
- `#root` is the outer query container for these shell-level rules; the shell
  remains the query container for the content grid.
- If a host is shorter than the panel's `min-h-[22rem]` floor, `main` scrolls.

The shell carries `data-chat-expanded="true|false"` so the small-container
header rule can follow the conversation state without a second React tree.

### Panel height

Height is expressed through two CSS custom properties on `.evolve-shell`:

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
```

`#conversation` uses `height: var(--evolve-chat-compact-height)` and
`height: var(--evolve-chat-expanded-height)` when expanded, plus
`max-height: 100%`. In an iframe `svh` is the frame height; in a host page the
host can override the two properties to match the widget's available height.
The `max-height` clamp and the message list's `overflow-y-auto` keep the panel
inside its parent and scrollable when space is tight.

## Design

### State and layout

`App.tsx` owns `chatExpanded` because the main grid has to reflow. It passes
`expanded` and `onToggleExpanded` to `ChatPanel`. The grid uses the container
two-column layout normally and `grid-cols-1` while the chat is expanded and no
quiz is open.

### Panel sizing

- Compact: `min(46rem, 74vh)` / `min(46rem, 74svh)` (up from
  `min(44rem, 70vh)`).
- Expanded: `min(60rem, calc(100vh - 6rem))` /
  `min(60rem, calc(100svh - 6rem))`.
- `min-h-[22rem]` stays so short viewports remain usable.
- The `#conversation` rule in `index.css` gains a `height 300ms ease`
  transition inside the existing `prefers-reduced-motion: no-preference` block,
  so the height snaps under reduced motion.

### Control

The header action row gains a secondary button, styled like "New conversation",
placed before the existing actions. It uses `aria-expanded` and
`aria-controls="conversation"`, and its label switches between "Expand" and
"Collapse". Focus stays on the button after the toggle.

New UI copy keys, added to all four locales:

| key | en | fr | ar | mey |
| --- | --- | --- | --- | --- |
| `expandConversation` | Expand | Agrandir | توسيع | كبّر |
| `collapseConversation` | Collapse | Réduire | تصغير | صغّر |

### What is left to the builder

Exact easing curve and the precise expanded height cap, if a screenshot at the
target viewport or widget size suggests a different value. Whether the host
overrides the height properties is a future integration decision.

## Verification

- `npm run typecheck`, `npm test`, `npm run lint`, `npm run build`.
- Browser check at 1280×720: compact and expanded screenshots, measured panel
  and message-list heights, `aria-expanded` state, and the sidebar position.
- Container check: narrow the shell (or `#root`) to a widget width while the
  browser stays wide, and confirm the grid stacks and the sidebar moves below.
- Widget frame check: embed at ≈418×598 and ≈320×598; confirm the shell stays
  inside the frame, the site header hides while expanded, the message list has
  usable height, and there is no horizontal overflow.
- Narrow viewport (≈390px and ≈360×600) and RTL locale check.
- Keyboard: Tab to the button, Enter/Space toggles, focus stays on the button.
- Reduced motion: emulate `prefers-reduced-motion: reduce` and confirm the
  height change is not animated.
