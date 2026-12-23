---
status: done
branch: prog/follow-ups/f570-examples-native-nested-light-theme-readable
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f570-examples-native-nested-light-theme-readable
plan-id: p-01MAHFMFYC820RJ9N6MVE2RH64
---

# Native nested light theme readable

## Review panel

👉 **Decide:** none — approve if a light `Card` around the sample is the right surface.
📍 greenrack · 1 phase · done. Panel: backend, lang:typescript, react, tui, ui-design, unix (sonnet), codex.
**Changed by review:** scroll step and before reading; default `Card` size; setup commands; one phase.
**Verdicts:** round 1: 4 approve, 2 approve-with-changes; round 2: 6 approve; 1 carried; words 277 → 340 (×1.23).

## Picture

```
before:  dark canvas > ThemeProvider light > Text            (dark on dark)
after:   dark canvas > ThemeProvider light > Card > Text     (dark on light)
```

A nested native provider sets tokens and text colour; the Card paints the surface.

## Goal

The "Nested light theme" sample on the first screen of `examples/native` is
readable when the device is dark: its text has a light surface behind it and
measures at least 4.5:1 against it.

## Non-goals

No change to a published package. A nested `ThemeProvider` keeps painting no
background: on native only the outermost one paints the canvas, the rest is the
caller's, as `DialogDemo.tsx` already does.

## Code review

- greenrack: react, ui-design (backend, lang:typescript, unix, tui left out: one JSX wrapper in an example screen, no logic, type or CLI change)

## Behaviour

The sample draws inside a `Card` (default `outlined` variant and default size)
nested in `ThemeProvider theme="light"`, so the surface is the light theme's
`colors.bgCard` and the text its `colors.text`. `Card` is already imported.

## Phases

- [x] Phase 1 — wrap the sample's `Text` in a `Card` and record the Resolution: `examples/native/src/AllExports.tsx`, `docs/programmes/follow-ups/f570-examples-native-nested-light-theme-readable.md`

## Decision log

- 2026-12-23 — caller-side `Card` over painting `bg` in nested providers, because
  the latter changes a published component for one sample. Done by hand, not
  through relais: a one-line change. decided-by: agent (ADR-0080).

## Verification

- Debug launch on the iPhone 17 Pro simulator (iOS 26.5), dark appearance, Metro
  serving this worktree; scroll the first route to its end (AXe swipe, or
  `scrollToEnd` through the Metro debugger), since the sample is the page's last
  child. Before the change: dark text on the dark canvas. After: dark text on a
  light card. Screenshot both, sample pixel colours and compute contrast; after is
  at least 4.5:1.
- Setup, in order, as CI does: `pnpm install --frozen-lockfile`, `pnpm native:install` (without `SKIP_SKIA_DOWNLOAD`, since the simulator build needs Skia's binaries), `pnpm --filter @greenharness/greenrack-tokens run build`.
- Then `pnpm typecheck:native:example` and `pnpm native:export` exit 0.

Observed, 2026-12-23:

- Before, dark appearance, page scrolled to its end with AXe → text `rgb(26, 26, 26)` on the canvas `rgb(15, 15, 15)`, 1.10:1.
- After, same route and state → text `rgb(26, 26, 26)` on the card `rgb(245, 245, 245)`, 15.96:1; the page around the card stays dark.
- `pnpm typecheck:native:example` → exit 0. `pnpm native:export` → exit 0, iOS and Android bundles.
- The setup installs were already in the worktree. The app was an existing Debug build, with Metro serving this worktree.

## Implementation review

- implementation-review: approve-with-changes; the one finding, results missing from this plan, is fixed here (72.7k tokens, 40 s).
- react: approve (67.1k, 31 s).
- ui-design: approve (85.7k, 35 s); an off-centre `@` addon in the same screen predates this change and goes to the leftovers.

## Full reviews (reference)

Carried into implementation (codex, medium): sample solid glyph and flat card
interiors, excluding antialiased edges; record RGB values and ratios in the
Resolution and the PR; the tokens give about 15.96:1; the canvas stays dark.

- backend (58 s, 51k; then 20 s, 37k): approve-with-changes, then approve.
- lang:typescript (49 s, 50k; then 11 s, 33k): approve, approve.
- react (62 s, 47k; then 25 s, 39k): approve, approve.
- tui (43 s, 39k; then 12 s, 32k): approve, approve.
- ui-design (47 s, 39k; then 18 s, 34k): approve, approve.
- unix (44 s, 39k; then 13 s, 34k): approve-with-changes, then approve.
- codex: approve-with-changes, the carried finding above.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,tui,ui-design,unix,codex body-sha=6dd86fdbdce5 -->
