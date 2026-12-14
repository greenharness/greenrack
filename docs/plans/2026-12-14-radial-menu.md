---
status: done
branch: prog/schema-studio/t55-greenrack-radial-menu
repos: [greenrack]
adrs: []
ticket: schema-studio:schema-studio/t55-greenrack-radial-menu
plan-id: p-01M9RZ61H2QHZSMEPJ8HQ2QPYN
---

# Add a RadialMenu to greenrack-ui

## Review panel

👉 **Decide:** none — approve if a pills-on-a-ring portalled menu with a pointer-flick state machine is the answer to t55.
📍 greenrack · 2 phases · 1 release · next: Phase 1. Panel: backend, lang:typescript, react, ui-design, tui, unix (sonnet).
**Changed by review:** gesture failure handling, pill visual contract and `tone`, release split into Phase 2, `layoutRing` geometry.
**Verdicts:** 5 approve-with-changes, 1 approve; backend delta approve-with-changes (3 applied, `adds=contract` rejected: additive export, not a contract consumers adapt to); words 733 → 960.

## Picture

none: one component, a ring of buttons around a point.

## Goal

schema-studio's diagram editing (programme ticket t55) needs a radial (marking) menu for canvas objects, which `Menu` (a dropdown anchored to a trigger button) cannot be. Add `RadialMenu` to `@greenharness/greenrack-ui` (web only, like DragDrop) and release it.

API, one component in `packages/ui/src/components/RadialMenu/` (picked mockup: `GameFeel.dc.html` direction D, in schema-studio):

- `<RadialMenu items={[{id, label, icon?, disabled?, tone?: 'danger'}]} onSelect={(id) => …} label="Column actions" onOpenChange? >{children}</RadialMenu>`. A wrapper `html.div` that is a real box (`display: block`, never `display: contents`, which has no box for `touch-action`) listens around `children`; the popup is a sibling of it, portalled, so React portal bubbling cannot reach the wrapper handlers. 2 to 8 items, clockwise from the top; fewer than 2 or more than 8 is a dev warning (fewer: never opens; more: extras dropped). It suppresses the native context menu for everything inside; a nested `RadialMenu` is out of scope.
- **Opening.** `contextmenu` on the wrapper opens at the pointer; a keyboard one (`detail === 0`, Shift+F10 or the menu key) opens at the target's centre, so the focused child must be focusable (the meta says so). A touch or pen `pointerdown` held 500 ms without moving past 8 px opens it (long press). A primary mouse press does not. The wrapper sets `touch-action: none`, `-webkit-touch-callout: none`, `user-select: none`.
- **Flick.** A right `pointerdown` opens at once; after a long press the same `pointerId` stays tracked on `window` (others ignored). Past a 24 px dead zone the item matching the drag angle highlights; release selects it. Release inside the dead zone leaves it open for a click or tap. A `contextmenu` that follows (before or after `pointerup`, by platform; Android after a long press) is only prevented: an `openedByPress` ref makes it a no-op, so it never reopens or moves the menu. `pointercancel`, `lostpointercapture`, window `blur` and unmount clear the timer and listeners and close it. Only the highlighted index is state, set when it changes; `onSelect` and `items` are read through refs. The outside-press handler ignores the opening pointer.
- **Visual** (GameFeel 618-622). Ring disc: hairline `border-strong`, `scrim-soft`, `shadow-lg`, accent hub dot. Items are pills (`bg-elevated`, hairline `border-strong`, `radius-full`), at least 44 px (`touchTarget`) wide and 44 px tall, the label shown (capped at 96 px with an ellipsis), icon optional. Highlighted: `accent` with `accent-contrast`; `tone="danger"`: `error-text`; hover, `:focus-visible` and disabled (muted text and `aria-disabled`, not colour alone) are distinct. Tokens only.
- **Layout.** `layoutRing(n, viewport)` starts from `itemWidth` 96 and the radius `max(64, chord)`, grows the radius until no two pill rects (itemWidth x 44) come within 4 px, and shrinks `itemWidth` (to 44 at least) until the ring's extent fits the viewport; no measuring. The ring centre is clamped into `documentElement.clientWidth/clientHeight` with an 8 px margin, in a layout effect on open (no SSR access, no unclamped flash); a viewport still too small centres it. Pure `geometry.ts`: `ringRadius`, `itemCenter`, `clampCenter`, `pickByAngle`, `stepEnabled`.
- **Keyboard.** The popup takes focus on open. Arrows move the highlight (wrapping, skipping disabled), Home/End jump, Enter or Space selects, Escape closes and refocuses the previously focused element (and stops propagation so an enclosing Popover or Dialog stays open), Tab closes.
- **Semantics and motion.** `role="menu"` with `aria-label`, items `role="menuitem"` named by `label`, `aria-activedescendant`. Portalled into the ThemeProvider mount at `layers.popup`, registered with `usePopoverLayer`. The enter animation (scale and fade, `duration.fast`) is `none` under `prefers-reduced-motion: reduce`. A press outside closes it.
- **Docs.** `RadialMenu.meta.ts` names it a `Menu` alternative for canvas objects (plain one-line strings; says web only and that the child must be focusable); Menu's meta gets the reverse `relatedTo`. `packages/cli/registry.json` is regenerated with `pnpm greenrack:registry`.
- Contract: a new public export of a published package. Not exported from `index.native.ts` (web only, like DragDrop).

## Phases

- [x] Phase 1 — greenrack code: `packages/ui/src/components/RadialMenu/RadialMenu.tsx`, `packages/ui/src/components/RadialMenu/geometry.ts`, `packages/ui/src/components/RadialMenu/styles.css.ts`, `packages/ui/src/components/RadialMenu/RadialMenu.meta.ts`, `packages/ui/src/components/RadialMenu/RadialMenu.stories.tsx`, `packages/ui/test/radial-geometry.test.ts`, `packages/ui/src/index.ts`, `packages/ui/src/components/Menu/Menu.meta.ts`, `packages/cli/registry.json`, a `changes/` fragment; PR merged on green CI.
- [ ] Phase 2 — release, alone (irreversible), nothing edited but `CHANGELOG.md` by the release: the next minor `v*` tag via `tag-release`; `npm view @greenharness/greenrack-ui version` reads it and a clean install resolves `RadialMenu`.

## Verification

- Unit (`unit` project, `radial-geometry.test.ts`): pairwise pill-rect gap is at least 4 px for n = 2..8, at 1280 and at 360 px wide (`itemWidth` shrinks); clamping at each corner keeps every item inside a 360x640 viewport; `pickByAngle` for 8 compass directions at n = 4 and 8, none inside the dead zone, disabled skipped; `stepEnabled` wraps.
- Stories with play functions, using dispatched `PointerEvent`s (`pointerType` set): right-button flick selects the top item; click mode after a dead-zone release; touch long press (real 500 ms wait; a move past 8 px earlier does not open; a primary mouse press does not open); a late `contextmenu` after a flick does not reopen; `pointercancel` closes and leaves no `window` listener; keyboard (contextmenu by keyboard, arrows, Enter, disabled skipped; Escape closes and `document.activeElement` is the prior element); clamping at all four corners at 360 px (every item rect inside); semantics (`menu` by name, `menuitem`s named by label, `aria-disabled`); outside press closes; reduced motion (`animation-name: none`); inside a Dialog it sits above it; `tone="danger"`, long label capped, fewer than 2 items does not open (the dev warning is not asserted: `devWarnOnce` warns once per page).
- `pnpm typecheck`, `pnpm lint` and `node packages/cli/scripts/build-registry.mjs --check --check-docs` exit 0 (a stale registry names `pnpm greenrack:registry`); the RadialMenu entry reads well through the CLI at 80 columns; `pnpm test` on RadialMenu and Menu stories: 0 failed.
- Browser check in Storybook at 360 px and 1280 px: open, flick, clamp, console clean; contrast of the highlighted and danger pills.

## Non-goals

- Nested (sub) rings, item shortcuts, a native implementation, schema-studio's use of it (ticket t56).

## Code review

- greenrack: lang:typescript, react (backend, unix, tui left out: no server or CLI code)

## Observed (Phase 1)

- Unit `radial-geometry.test.ts` 10 passed; `RadialMenu` and `Menu` storybook tests 29 passed (14 RadialMenu stories: flick, click mode, semantics and tones, keyboard, Escape and Tab focus, touch long press with the late `contextmenu`, primary press, `pointercancel` listener cleanup, outside press, clamping at 360 px at all four corners, reduced motion by emulation both ways, too few items, inside a Dialog); `build-registry.mjs --check --check-docs` exit 0; pre-commit typecheck and lint passed.
- Browser check in dev Storybook (tree d6851814, attestations/d68518147798): at 1280x800 and 360x640 the ring is 128 px, four pills 96x44 inside the viewport, Delete in `error-text` (252,165,165), Ref `aria-disabled`, two ArrowRight highlight Note (accent fill), Escape closes and focus returns to `orders.status`, console clean, 185 requests 200/304. Clamping is asserted by the story at the corners (the check's one dispatch landed on the button, away from the corner).
- Deviations: no `title` on a capped label (react-strict-dom's `html.div` takes no `title`; the label is still the accessible name); the release note is `.changeset/radial-menu.md` (this repo keeps changesets there); the ring is placed from the press point, and flick direction is measured from it.

## Implementation review

- implementation-review (opus): approve-with-changes, then three deltas; fixed: late-`contextmenu` guard, flag arguments split, names, tests that could not fail; deliberate: no `title` on a capped label, no warn assertion. Last pass on tree 327c19ad.
- lang:typescript (sonnet): approve-with-changes, then approve; fixed: boolean `openAt`, casts, `pillGap` alias, `readonly` items; deliberate: the double cast on `cdp()`.
- react (sonnet): approve-with-changes, then approve; fixed: Tab restores focus, reduced-motion story emulates both ways; deliberate: no `title`.
- Browser check ran on tree d6851814, before the Tab and late-`contextmenu` changes; those are covered by stories (29 passed on the final tree).

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,ui-design,tui,unix body-sha=daea249b4535 -->
