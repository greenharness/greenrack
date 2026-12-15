---
ticket: greenrack:follow-ups/f37-barchart-legend-names-series-by-position
status: active
---

# BarChart's legend note names each number by its series

## Goal

The legend of `BarChart` names series in words. The swatch row already prints
each series' `label` in both orientations; what still goes by position is the
vertical legend's last-bar note (`8 Oct · 32 / 3`). Name each number:
`8 Oct · Resolved 32 / Escalated 3`. The row orientation has no legend note
(its numbers sit in the bar, named by the swatch row and the data table), so
it is unchanged; a series always has a required `label`, so no fallback is needed.

## Steps

1. `BarChart.tsx`: a `namedNumbersOf` beside `numbersOf`; the legend note uses it.
   Doc comment records the decision.
2. `BarChart.stories.tsx`: `Vertical` play reads the new note text.
3. Verify: typecheck, the BarChart story tests, prettier.

## Code review

- greenrack: react, lang:typescript

## Verification record

- `pnpm run typecheck` → exit 0.
- `vitest --project=storybook --run BarChart` → 4 passed (Vertical asserts the named note).
- `prettier --check` on BarChart.tsx and BarChart.stories.tsx → exit 0 (after the split into `namedNumbersOf`).
