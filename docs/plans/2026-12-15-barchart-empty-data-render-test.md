---
status: done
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

- Input `data: []` (vertical, row, vertical with `categoryLabel: "Day"`) → expected markup has `role="img"` with `aria-label`, the table `aria-label`, the series `columnheader`s, and no `role="rowheader"`. Actual, on tree ce4d2d18: `pnpm exec vitest --project=unit --run packages/ui/test/bar-chart-empty.test.ts` → `Tests 4 passed (4)`, exit 0; the three empty cases and the control case pass.
- Mutation check: a row rendered for empty data (a temporary edit to BarChart.tsx). Actual: 3 of 4 cases fail; the first failing assertion is the row count, `expected 2 to be 1`. Revert with `git -C <worktree> checkout -- packages/ui/src/components/BarChart/BarChart.tsx`: `git diff --exit-code` on that file exits 0, and `git status --short` lists only `packages/ui/test/bar-chart-empty.test.ts`.
- `pnpm run typecheck`: exit 0 in the first code commit's gate (29 checks passed at 09a16758 and ce4d2d18, lint, lint-js and typecheck).
- Pre-commit gate (greengate, at ce4d2d18): lint, lint-js and typecheck passed. Tests do not run at pre-commit here; the explicit vitest run above is the test evidence. greengate also warns that CI's test steps differ from the local commands (`.github/workflows/ci.yaml` lines 76, 120, 180); that warning is outside this change.
- `eslint packages/ui/test/bar-chart-empty.test.ts`: exit 0. `prettier --check` on the file: passes on two passes.

## Code review

- greenrack: none — test-only change with no behaviour, contract, UI or ops surface.

## Implementation review

- implementation-review (opus), round 1 on tree 7cb951a2: approve-with-changes. Three findings: tone keys and finite gridline percentages fixed in ce4d2d18; the pre-commit row observed above.
- Delta on tree a63c263f: approve-with-changes. Both fixes resolved, no new problem; candidate db58982243ba ruled fine.
- Tokens and time: round 1 61.7k tokens, 65 s; Delta 48.8k tokens, 55 s.

## Browser check

none: the change is a node test of rendered markup; no visible change, no route.

<!-- panel: repos=greenrack adds= reviewers=backend,typescript,react,ui-design,tui,unix,codex body-sha=704495f3be64 -->
