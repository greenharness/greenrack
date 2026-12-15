---
status: active
branch: prog/follow-ups/f39-barchart-render-test-for-empty-data
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f39-barchart-render-test-for-empty-data
plan-id: p-01M9W874C79TE17A34JV3KH22X
---

# BarChart renders empty data under test

## Review panel

👉 **Decide:** none — approve if the test pins the agreed empty output: no throw, a labelled drawing, and a header-only table.
📍 greenrack · 1 PR · next: write the test, then implement. Panel: backend, typescript, react, ui-design, tui, unix (sonnet); Codex (gpt-6-astra).
**Changed by review:** mocks for react-strict-dom and the styles module; a negative control case; header and no-NaN assertions.
**Verdicts:** round 1: 2 approve-with-changes, 2 approve; round 2: 5 approve, 1 approve-with-changes; Codex approve-with-changes; 4 carried into implementation; words 180 → 445 (×2.47), the growth is the mock contract the reviews required; remove 0, merge 0.
📄 Full reviews: docs/plans/2026-12-15-barchart-empty-data-render-test.reviews.md

## Goal

Nothing pins what `BarChart` renders when it has no data. Add a render test that `BarChart` with no data, in both orientations, renders without throwing, keeps its drawing labelled, and leaves the data table with its header and no data rows. No component behaviour changes.

## Phases

- New `packages/ui/test/bar-chart-empty.test.ts` (node unit project, `renderToStaticMarkup` with `createElement`, the pattern of `ordered-list-native.test.ts`). It mocks statically with `vi.mock`, hoisted as in `code-block-diff.test.ts`: the unit project has no StyleX or babel plugin, so the real `react-strict-dom` and styles cannot compile under node. The `react-strict-dom` mock gives `css.create` as identity and `html.div`/`html.span` stubs that destructure `style` out (BarChart passes arrays with `false` entries, which must not reach the DOM), forward `role` and `aria-label`, and render `children`. The `styles.css` mock defines the tone keys (`success`, `error`, `warning`, `info`, `muted`), every plain class read at load, and `gridlineAt`, `stackAt`, `segmentAt` and `rowSegmentAt` as functions returning `{}` (`niceScale(0)` always yields three gridlines, so the empty vertical case calls `gridlineAt`). The `visually-hidden.css` mock defines `base` and `text`.
- First in this phase, confirm `BarChart` imports and renders under node with those mocks before writing the cases in `packages/ui/test/bar-chart-empty.test.ts`.
- Cases in `packages/ui/test/bar-chart-empty.test.ts`: vertical with `data: []`; row with `data: []`; vertical with `data: []` and `categoryLabel: "Day"`.
- Each empty case in `packages/ui/test/bar-chart-empty.test.ts` asserts: no throw; the markup holds no `NaN` or `undefined` (the `niceScale(0)` path); the `role="img"` drawing carries its `aria-label`; the `role="table"` carries `<label>, data`; the header row holds one `columnheader` per series, plus the `categoryLabel` one when set; and no `rowheader` cell.
- A fourth control case in `packages/ui/test/bar-chart-empty.test.ts` renders a vertical chart with one datum holding a positive value and expects a `rowheader`, so the empty-case assertion can fail.
- From the worktree root, verify `packages/ui/test/bar-chart-empty.test.ts` with `pnpm exec vitest --project=unit --run packages/ui/test/bar-chart-empty.test.ts`, then typecheck and lint in the pre-commit gate.

## Verification

- Input `data: []` (vertical, row, vertical with `categoryLabel: "Day"`) → expected markup has `role="img"` with `aria-label`, the table `aria-label`, the series `columnheader`s, and no `role="rowheader"`. Actual: `pnpm exec vitest --project=unit --run packages/ui/test/bar-chart-empty.test.ts` passes all three empty cases and the control case.
- Mutation check: temporarily make the component render a row for empty data; the `rowheader` assertion must fail (non-zero exit). Revert with `git -C <worktree> checkout -- packages/ui/src/components/BarChart/BarChart.tsx`, then `git -C <worktree> status` must show only `packages/ui/test/bar-chart-empty.test.ts` changed.
- `pnpm run typecheck`: clean.
- Pre-commit gate (amont): lint and tests pass.

## Code review

- greenrack: none — test-only change with no behaviour, contract, UI or ops surface.

## Browser check

none: the change is a node test of rendered markup; no visible change, no route.

<!-- panel: repos=greenrack adds= reviewers=backend,typescript,react,ui-design,tui,unix,codex body-sha=704495f3be64 -->
