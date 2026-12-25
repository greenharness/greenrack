# Full reviews: BarChart renders empty data under test

Reviews of the plan at body-sha 704495f3be64.

## Full reviews (reference)

- backend (sonnet): round 1 approve-with-changes (header assertions, niceScale NaN check, Code review line); round 2 approve on the final body.
- typescript (sonnet): round 1 approve-with-changes (high: mock react-strict-dom and the styles); round 2 approve. Carried into implementation: the NaN check does not reach the style percentages, only the labels.
- react (sonnet): approve, round 1 and final body.
- ui-design (sonnet): approve, round 1 and final body.
- tui (sonnet): approve, every round.
- unix (sonnet): round 1 approve; round 2 approve-with-changes. Carried into implementation: the revert check should be `git diff --exit-code` on BarChart.tsx, not a glance at `git status`.
- codex (gpt-6-astra): final review, approve-with-changes. Carried into implementation: assert the row count (one header row for empty data, two for the control), not only the absent rowheader; and name the pre-commit gates honestly, since tests run in the explicit vitest step and not at pre-commit.
