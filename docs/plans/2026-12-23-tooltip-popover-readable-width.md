---
status: done
branch: prog/follow-ups/stoic-kite-tooltip-and-popover-wrap-at-a-readable-line-leng
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/stoic-kite-tooltip-and-popover-wrap-at-a-readable-line-leng
plan-id: p-01MAHXCYF0CY8C70017JZ547MA
---

# Tooltip popover readable width

## Review panel

👉 **Decide:** none — approved by the programme; the bet is that a 320px popover default suits consumers.
📍 greenrack · 1 phase · next: Phase 1. Panel: backend, typescript, react, ui-design, tui, unix (sonnet).
**Changed by review:** popover `width: max-content`; `break-word` not `anywhere`; guards split from fail-first checks.
**Verdicts:** round 2: 2 approve, 4 approve-with-changes; 4 carried; codex: usage limit, not run.

## Picture

```
 before, 1440px          after
 one line, ~1400px       Tooltip  wraps at popupMaxW (280px)
                         Popover  wraps at popoverW  (320px)
                                  width / maxWidth props still win
 narrow screen           both: min(token, 100vw - margins)
```

A long text wraps at a token width, and still yields to a narrow screen.

## Goal

A long tooltip or popover text on a wide screen wraps at a readable line length instead of running across the viewport, and both still fit a narrow screen.

## Non-goals

- React Native: `Tooltip.native` draws no bubble; `Popover.native` keeps its window cap (a tablet cap is a leftover to file).
- No new sizes token, no new prop.
- Explicit `width` / `maxWidth` on `Popover.Popup` keep today's behaviour.

## Code review

- greenrack: react, lang:typescript (unix, tui left out: no command line change)

## Behaviour

- `Tooltip`: `maxWidth` is `min(sizes.popupMaxW, calc(100vw - 2 * spacing.xs))`. A short text stays one line; a long one wraps at 280px; an unbroken string still wraps (`overflowWrap: anywhere`, unchanged).
- `Popover.Popup` with neither `width` nor `maxWidth`: `width: max-content` (so the measured width does not depend on the previous position), `maxWidth: min(sizes.popoverW, calc(100vw - 2 * spacing.sm))`, `overflowWrap: break-word` and `minWidth: min-content`. `min-width` beats `max-width`, so content of a fixed or unwrappable width (a 400px box, a `nowrap` row) still grows the popup as today. `break-word`, not `anywhere`: `anywhere` is inherited and shrinks `min-content` to one character, so rows of controls would break mid-word. Limit: an unbroken string or fixed content wider than the screen still overflows it, as today; only wrappable content is guaranteed to fit.
- With `width` or `maxWidth`, nothing changes.
- Consumer-visible change (release note in the PR body): wrapping content wider than 320px in a popover with no size prop now wraps at 320px; `maxWidth="..."` widens it.

`popupMaxW` (280px, used by no component) is the tooltip measure: about 45 characters at the tooltip's 12px. `popoverW` (320px) is about 40 characters at the popover's 14px inside its `md` padding.

## Phases

- [x] Phase 1 — the two caps, their browser tests and the prop docs: `packages/ui/src/components/Tooltip/styles.css.ts`, `packages/ui/src/components/Popover/styles.css.ts`, `packages/ui/src/components/Popover/Popover.tsx`, `packages/ui/src/components/Tooltip/Tooltip.stories.tsx`, `packages/ui/src/components/Popover/Popover.stories.tsx` (plus whatever `pnpm greenrack:docs` rewrites from the changed JSDoc)

## Decision log

- 2026-12-23 — reuse `popupMaxW` and `popoverW`, because both values are already the readable measure wanted. decided-by: agent (ADR-0080)
- 2026-12-23 — Popover gets a default cap too, because its text runs as long as a tooltip's. decided-by: agent (ADR-0080)

## Verification

- Storybook browser tests (`pnpm test --run`), new stories: at a 1440px viewport a long tooltip is 280px wide on several lines and a long popover text 320px; a popover holding a 400px box is wider than 320px and contains it; the popover at a 320px viewport and the tooltip at a 240px one are inside it.
- The 280px and 320px width assertions, a popover near the right edge on first open and on reopen included, fail on the unchanged styles. The others are regression guards that pass there: a 400px box, a row of multi-word toggles wider than 320px splitting no word, a long text with `maxWidth="pickerMaxW"` wider than 320px, the popover rect inside a 320px viewport and the tooltip rect inside a 240px one.
- `browser-check` on local Storybook at 1440px and 320px: the same widths measured, screenshots filed.
- `pnpm typecheck`, `pnpm lint`.

## Outcome

Shipped as planned. Observed: `pnpm typecheck` and `pnpm lint` exit 0; the two new stories fail on the old styles (2 failed, 12 passed) and pass on the new; the full story suite had 802 passed and 14 timeouts under load, and those files then passed (187 of 187). Browser, 1440px: tooltip 844.8 → 280px, popover 976 → 320px (also near the right edge, twice), 400px box popover 434px, toggle row 643px with no word split. 320px: tooltip 280px and popover 304px, both inside. Shots in `attestations/98a35edf24a4`.

## Implementation review

- implementation-review: approve-with-changes, 4 low, all fixed; 110k tokens, 64 s.
- react: approve-with-changes, 1 low (test id), fixed; 73k, 32 s.
- lang:typescript: approve-with-changes, 2 low (native doc claim, `!`), fixed; 79k, 40 s.

## Full reviews (reference)

Round 1 (sonnet): backend, typescript, react, ui-design approve-with-changes; tui, unix approve. Accepted: width max-content, break-word, guard split, stated overflow limit. Rejected: popover lineHeight (out of scope, a leftover).
Round 2: tui, unix approve; the other four approve-with-changes, low findings only, carried into implementation:

- the near-right-edge 320px check is a fail-first assertion, not a guard;
- popover lineHeight follow-up (listed in leftovers);
- `break-word` is inherited and only acts inside descendants narrower than their text.
  Codex: not run, usage limit until 2026-12-26.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,ui-design,tui,unix body-sha=c7eabaaa34f4 -->
