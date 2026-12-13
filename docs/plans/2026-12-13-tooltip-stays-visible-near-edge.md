---
status: active
branch: prog/follow-ups/f164-greenrack-tooltip-collision
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/f164-greenrack-tooltip-collision
plan-id: p-01M9PQ1KZJQQS2C96HW27XA7CG
---

# Tooltip stays visible near a clipping edge

## Review panel

👉 **Decide:** none — approve if a portalled, fixed, viewport-clamped tooltip (Popover's pattern) is the answer to f164.
📍 greenrack · 1 phase · 1 release · next: Phase 1. Panel: backend, lang:typescript, react, ui-design, unix, tui (sonnet), codex.
**Changed by review:** hidden first paint, hidden (not unmounted) off-screen; `layers.popup`; unit test under `packages/ui/test/` (Codex).
**Verdicts:** final 5 approve, 1 approve-with-changes; Codex approve-with-changes (2 high applied); 9 carried; words 584 → 849 (×1.45, agent-decided in a drive); remove 0, merge 0.
📄 Full reviews: [2026-12-13-tooltip-stays-visible-near-edge.reviews.md](2026-12-13-tooltip-stays-visible-near-edge.reviews.md)

## Picture

none: one component's placement.

## Goal

The web `Tooltip` popup is a child of the trigger's wrapper: `position: absolute`, `white-space: nowrap`, centred on the trigger, with no collision handling. Since f152, `AppShell.Main` in `scroll="page"` mode has `overflow-x: clip`, so a tooltip on a trigger near Main's right edge is cut at that edge, and any `overflow: hidden` ancestor cuts it the same way.

Answer to the ticket's question: both. The popup renders in the ThemeProvider portal mount (`usePortalMount()`, else `document.body`), as Popover, Menu, Select and Dialog already do and as ThemeProvider's own comment says Tooltip should, so no ancestor of the trigger can clip it. It is `position: fixed` at coordinates measured from the trigger, on the requested side, flipped to the opposite side when it does not fit there and the opposite side does, and clamped into the viewport on the cross axis, with a small margin. It mounts `visibility: hidden` at 0,0; a layout effect measures it, places it and shows it before paint, so no frame shows it unplaced. It re-measures on scroll (capture), resize and a `content` change while open, and is `visibility: hidden` (still mounted, listeners still attached while `open`, so it returns when the trigger scrolls back) while the trigger lies wholly outside the viewport (a fixed popup would otherwise stay pinned at the edge, away from it).

Shape of the change, in `packages/ui/src/components/Tooltip/` (plus a comment in `packages/tokens/src/tokens/layers.css.ts`):

- `position.ts` (new): a pure `computeTooltipPosition({anchor, popup, viewport, placement, offset, margin})` for the four placements (`top | bottom | left | right`), returning `{top, left, placement}`. Popover's `computePopoverPosition` has only top and bottom, so it is not reused; the logic is the same rule extended to the horizontal axis.
- `Tooltip.tsx`: a ref on Root's wrapper (the anchor); the popup goes through `createPortal` into the mount; a `useLayoutEffect` measures before paint, keeping `{top, left}` in state with Popover's equality bail-out; it adds `resize` and capture `scroll` listeners while open and removes them in its cleanup; another cleanup clears the show timer on unmount; the portal is skipped when `typeof document === 'undefined'`. `id`, `role="tooltip"` and `aria-describedby` are unchanged. Nothing is rendered on the server (the popup only exists while open).
- `styles.css.ts`: `popup` becomes `position: fixed` with dynamic `top`/`left`; through a `popupPosition(top, left)` function style as Popover's; the four placement offset classes go. The gap to the trigger and the viewport margin are `SPACING_PX.xs` from `@greenharness/greenrack-tokens/keys`, the number behind today's `spacing.xs` margin. `white-space: nowrap` becomes `width: max-content` with `max-width: calc(100vw - 2 × margin)`, so a short text stays on one line and a text wider than the screen wraps instead of being cut. Layer: `layers.popup`, the top layer below toasts: in the portal a tooltip's trigger can sit in a Dialog, a raised Popover or a Menu, and the tooltip must be above each. It is transient (it closes on blur and pointer leave), so it never stays over a modal opened later. `layers.css.ts`'s comment moves Tooltip from `floating` to `popup`.
- Native (`Tooltip.native.tsx`) is untouched: it draws no bubble.

## Phases

- [ ] Phase 1 — greenrack (code merged by this PR; next: the minor tag): `packages/ui/src/components/Tooltip/position.ts`, `packages/ui/test/tooltip-position.test.ts`, `packages/ui/src/components/Tooltip/Tooltip.tsx`, `packages/ui/src/components/Tooltip/styles.css.ts`, `packages/ui/src/components/Tooltip/Tooltip.stories.tsx`, `packages/ui/src/components/AppShell/AppShell.stories.tsx`, `packages/tokens/src/tokens/layers.css.ts` (comment), `.changeset/tooltip-collision.md`; PR merged; then the next minor tag after the latest `v*` (`tag-release`), every publish job green, `npm view @greenharness/greenrack-ui version` reads it.

## Verification

- New story `Layout/AppShell` `PageModeTooltipAtEdge` (test-only), in `AppShell.stories.tsx` beside `PageModeContainsOverflow`: a phone-width page-mode shell whose Main holds a trigger pushed to Main's right edge, with a tooltip text wider than Main's padding. Hover it; assert the tooltip is visible, its rect lies inside the viewport, it is `position: fixed` and not a descendant of Main (it may cross Main's edge: nothing clips it), and inside the rect of every ancestor of its own whose computed `overflow-x` is not `visible` (Main's `clip` included). Red on the current code first (the popup is inside Main and extends past its right edge).
- Unit test `packages/ui/test/tooltip-position.test.ts` (the `unit` project only discovers `packages/*/test/**`) for `computeTooltipPosition`: each placement in open space; flip top→bottom, bottom→top, left→right, right→left; cross-axis clamp at both viewport edges, on both axes; a popup taller than the viewport keeps its start at the margin; no flip when neither side fits.
- Existing Tooltip stories query the tooltip by role in `document.body` (it is no longer inside the canvas), wait past the delay with `waitFor` or pass `delay={0}`, and check each placement by the popup's rect against the trigger's, not by class; they still pass; a story assertion that the tooltip is outside the trigger's wrapper and that `aria-describedby` names it.
- A story scrolls a focused trigger out of the viewport: no tooltip is visible.
- `pnpm typecheck` and `pnpm lint` exit 0; `pnpm test` (storybook project) on the Tooltip, AppShell and Popover stories reports 0 failed.
- `.changeset/tooltip-collision.md` names `@greenharness/greenrack-ui` `minor`.

## Non-goals

- Arrow, hover-intent or touch behaviour changes; native. The popup stays non-hoverable, as today.
- Escape dismissal (WCAG 1.4.13): filed as a follow-up.

## Observed (Phase 1)

- Red first: `PageModeTooltipAtEdge` and `PageModeTooltipScrolledAway` fail on the old `Tooltip.tsx`/`styles.css.ts` (right edge past Main, the clipping ancestor; the tooltip stays visible scrolled away), and pass on the new code.
- Tree 3a167f5e (HEAD 5c45b66e): AppShell, Tooltip and Popover storybook tests 62 passed (the four Tooltip story updates and `WrapsWiderThanScreen`, an unbroken string: inside the viewport, `scrollWidth <= clientWidth`); `tooltip-position.test.ts` 9 passed in the `unit` project; the pre-commit gate (whole-repo `pnpm run typecheck` and `pnpm run lint`) 29 checks passed; `build-registry.mjs --check --check-docs` up to date.
- Found in review, beyond the body: a left or right tooltip with room on neither side goes above, else below (the unit case "no flip when neither side fits" holds for top and bottom); the viewport is `documentElement.clientWidth`/`clientHeight`, not `innerWidth`, so a classic scrollbar does not cover it; `packages/cli/registry.json` is regenerated (Tooltip's prop docs), as the pre-push registry check requires.
- Tree 8ff074a1 (HEAD f0c055e0), browser check in dev Storybook (attestations/8ff074a1d93a): at 360 px, main's "Right" tooltip ends at 397 of 360 (cut); the branch flips it left of the badge (169–256), `position: fixed`, z-index 1050, no console error. At 1280 px it sits right of the badge, 4 px apart; Default is unchanged (588–692, one line). AppShell edge at 414 px: the tooltip spans 85–410, past Main's 375 edge and whole on screen. The Placements story expects the requested side when it has room, else the flip; Tooltip stories 5 passed.
- Follow-ups filed to the greenrack inbox: Escape dismissal (WCAG 1.4.13); a readable line-length cap for tooltips (no sizes token).

## Implementation review

- implementation-review (opus): approve; four deltas, last approve on 8ff074a1; fixed: `popupPosition` name, story wrapper lookup, test comment, the Placements side check; plan prose under Observed.
- lang:typescript (sonnet): approve-with-changes, then approve; fixed: re-measure through `updateRef` instead of `content` deps; deliberate: `useLayoutEffect` (React 19, as Popover), story casts.
- react (sonnet): approve-with-changes, then approve; deliberate: Escape (non-goal, filed), `setCoords(null)` reset (bails out).
- interface-review (opus, advisory): fixed: scrollbar-free viewport, left/right fallback; deliberate: `SPACING_PX.xs` gap (as Menu, Select), viewport-only width cap (filed).

## Code review

- greenrack: lang:typescript, react (backend, unix, tui left out: no server or CLI code; ui-design left out: no colour, spacing or type change; only placement, wrapping of over-wide text and the layer change)

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,ui-design,unix,tui body-sha=0a4136f08cc7 -->
