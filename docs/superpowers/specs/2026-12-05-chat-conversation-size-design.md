# Chat conversation sizing — design

Date: 2026-12-05
Status: approved
Branch: `fix/chat-conversation-size`

## Intent

The conversation panel is too short to show a whole reply. The first attempt
added a text Expand/Collapse button, but the user rejected it as unprofessional:
the conversation should feel like a chat surface, not a settings panel. The
approved direction is to remove the control entirely and keep the conversation
large at all times.

EVOLVE still has to work inside a small floating widget later. The integration
is out of scope, but the layout must not assume it owns the whole browser
window.

## Chosen approach

**B — always large, no control.** Remove the Expand/Collapse button and all of
its state. The conversation is always sized for reading. On short viewports the
page scrolls naturally. The Generations sidebar stays beside the chat on wide
containers and stacks below on narrow containers.

Alternatives considered:

- **A — drag handle.** A grip on the panel edge, drag to resize. More control,
  but it is still an extra interaction and the user asked for no controls.
- **C — auto-expand.** Grow on composer focus/send. No visible control, but the
  page moves on its own and the user rejected unpredictable reflow.

## Goals

- Remove the Expand/Collapse button, its state, copy, and tests.
- Keep the conversation at a comfortable reading height at all times.
- Keep the Generations sidebar beside the chat on wide containers; stack it
  below on narrow containers.
- Keep the container-aware layout and the small-frame widget behavior.
- Preserve the existing palette, architecture, engines, storage, composer
  behavior, and message-generation rules.

## Non-goals

- No resize handle, no auto-expand, no modal, no fullscreen.
- No museum widget or host-page integration.
- No unrelated visual redesign.

## Layout contract

The app shell is the content container; `#root` is the outer query container.

- `App.tsx` keeps the `evolve-shell @container` shell and the
  `@min-[64rem]:grid-cols-[minmax(0,1fr)_19rem]` main grid. There is no
  conditional one-column state.
- `main` keeps `min-h-0`; a host that gives the shell a definite height can
  clamp it.
- `.evolve-shell` has `overflow: hidden` and `.evolve-shell > main` has
  `overflow-y: auto` at every width. When a host gives the shell a definite
  height, `main` scrolls instead of the panel escaping the host box.
- A `@media (max-height: 40rem)` clamp caps the shell at `100svh` for short,
  wide frames. The width container query still caps narrow frames. Both rely on
  the same base `overflow`/`main` scroll rules.
- The panel is always `min(60rem, calc(100vh - 6rem))`, with the `svh`
  progressive enhancement:
  `min(60rem, calc(100svh - 6rem))`.
- `#conversation` keeps `max-height: 100%`; the message list keeps
  `overflow-y-auto`.
- At 1280×720 the panel is 624px tall and the message list is about 316px.
  The page scrolls about 104px to reach the composer. On taller screens it fits.
- On wide containers the sidebar stays in the second column. The page height is
  driven by the taller sidebar, not by stacking the chat and sidebar.
- Below `64rem` the grid is one column and the sidebar follows the chat.

### Small containers (widget frame)

Below `40rem` the shell behaves like a widget rather than a page that grows past
its frame:

- `.evolve-shell` is capped at `100svh` and scrolls `main` internally.
- The site header becomes a compact row; the tagline is hidden below `40rem`.
- The composer footer switches to a row at `26rem`.
- The site header stays visible because there is no expand state to hide it.
- The conversation keeps the large height; `main` scrolls to the composer and
  the sidebar below it. At 418×598 the panel is 500px with a 132px list; at
  318×598 the list is 76px, so `main` scrolls the composer into view.
- If a host is shorter than the panel's `min-h-[22rem]` floor, `main` scrolls.
- A wide but short frame (for example 800×400) is clamped by the
  `max-height: 40rem` media query and scrolls `main`; the iframe document does
  not grow past the frame.

## Removed behavior

- `chatExpanded` state in `App.tsx`.
- `expanded` / `onToggleExpanded` props on `ChatPanel`.
- `data-expanded` on the conversation and `data-chat-expanded` on the shell.
- `expandConversation` / `collapseConversation` copy in all four locales and
  the dedicated i18n test.
- The expand-only `scrollIntoView` effect and `scroll-mt-4`.
- The `height 300ms ease` transition.
- The small-container rule that hid the site header while expanded.

## Verification

- `npm run typecheck`, `npm test`, `npm run lint`, `npm run build`.
- Browser at 1280×720: panel 624px, list ~316px, no
  `button[aria-expanded]`, sidebar beside the chat.
- Browser at 390×844: panel 748px, sidebar below, no horizontal overflow.
- Widget frame at 418×598 and 318×598: shell stays inside the frame, `main`
  scrolls, no horizontal overflow.
- Arabic and Hassaniya RTL: no overflow, existing labels intact.
- Reduced motion: no height transition.
- Before/after screenshots.

## Verification results (2026-12-05)

Commands:

- `npm run typecheck` — pass.
- `npm test` — 17 files, 131 tests pass (129 plus the two host-clamp contract
  tests).
- `npm run lint` — pass.
- `npm run build` — pass; only the pre-existing `main-*.js` chunk-size warning.

Browser (Chromium, dev server):

| Surface | Panel | List | Sidebar | Overflow |
| --- | --- | --- | --- | --- |
| 1280×720 | 624px | 316px | beside (784 + 304px grid) | none |
| 1280×600 | 504px | — | beside | none; `main` scrolls |
| 390×844 | 748px | 324px | below | none |
| Widget 418×598 | 500px | 132px | below | none; `main` scrolls |
| Widget 318×598 | 500px | 76px | below | none; `main` scrolls |
| Widget 800×400 | 352px | — | beside | none; `main` scrolls |
| Host gives the shell 400px at 1280 wide | 804px | — | beside | none; `main` scrolls |

- At 1280×720 the page is 1055px tall because the sidebar is taller than the
  chat; the page scrolls 104px to bring the composer fully into view.
- At 390×844 and in the widget frames the shell is exactly the frame height and
  `main` scrolls internally. Scrolling 96–168px aligns the composer with the
  bottom of the frame.
- A wide-short 800×400 frame is clamped by the height media query: the shell is
  398px, `main` scrolls, and the iframe document stays at 398px.
- A host that sets the shell to 400px at 1280 wide is respected: the shell is
  400px, `main` scrolls, and the page document height does not change.
- `#conversation button[aria-expanded]` is absent everywhere.
- French, Arabic, and Hassaniya render with the expected labels and direction.
  Arabic and Hassaniya are RTL with no horizontal overflow, and the sidebar
  still occupies the second grid column (visually on the left).
- `prefers-reduced-motion: reduce` yields `transition-duration: 0s`; the
  conversation has no height transition even when motion is allowed.
- `src/app/layout.test.ts` guards the base `overflow: hidden` / `overflow-y:
  auto` pair and the short-viewport clamp so the host behavior cannot silently
  regress.

Screenshots (in `C:\Users\Omar\AppData\Local\Temp\opencode\`):

- Button version (rejected): `evolve-compact.png`, `evolve-expanded.png`.
- Always large: `evolve-always-large-1280.png`, `evolve-always-large-390.png`,
  `evolve-always-large-390-bottom.png`, `evolve-always-large-fr.png`,
  `evolve-always-large-ar.png`, `evolve-always-large-mey.png`,
  `evolve-always-large-widget-418.png`,
  `evolve-always-large-widget-418-bottom.png`,
  `evolve-always-large-widget-318.png`,
  `evolve-always-large-widget-318-bottom.png`.
- Host-clamp fix: `evolve-fix-1280x600.png`,
  `evolve-fix-wide-short-host.png`, `evolve-fix-widget-800x400.png`.
