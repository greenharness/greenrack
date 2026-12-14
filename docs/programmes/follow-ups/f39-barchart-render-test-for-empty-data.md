+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# BarChart has no render test for empty data

## Question

Nothing tests what `BarChart` renders when it has no data: no series, or series with no bars. Does it render without error and show an empty state, and is that pinned by a test?

## Look at

- `BarChart` in `packages/ui/src/components/Charts/` and its existing tests (`bar-chart.test.ts` and the play tests).
- The t01 review note that there is no render test for empty data (greenrack v7.19.0).

## Answer looks like

A test that renders `BarChart` with empty data and asserts the outcome (no throw, and the agreed empty output in the hidden table or the drawing), passing in the verification loop. Or a recorded decision that empty data is not a supported input, with the prop's doc comment saying so.
