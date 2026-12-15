---
status: done
branch: prog/follow-ups/f38-barchart-missing-label-prop
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f38-barchart-missing-label-prop
---

# BarChart takes a missingLabel prop

## Goal

`BarChart` writes "no report" for a missing datum with no way to reword it. Add `missingLabel?: string`, default "no report", used for the gap and the data-table cell.

## Phase 1

- `BarChart.tsx`: prop, default constant, replace the three uses.
- Story `CustomMissingLabel` asserts the custom text shows and the default does not.
- Verify: typecheck, lint, BarChart story tests.

## Verification

- `tsc --noEmit` in packages/ui: clean.
- `vitest --project=storybook --run BarChart`: 6 passed, including `CustomMissingLabel` (gap and data-table cell) and `CustomMissingLabelRow`.
- `pnpm lint`: ran in the pre-commit gate (`lint`, `lint-js`): passed.

## Browser check

none: a prop changes one text string; the stories assert it in the rendered drawing and table in a real browser (vitest storybook project).
