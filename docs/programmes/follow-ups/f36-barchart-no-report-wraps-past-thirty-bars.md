+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# BarChart's "no report" label wraps when the chart has thirty or more bars

## Question

In a `BarChart` with 30 or more bars, does the "no report" label drawn for a missing day wrap onto several lines and push the bar geometry out of line, or get clipped? Should the label stay on one line at any bar count, and how?

## Look at

- `BarChart` in `packages/ui/src/components/Charts/` and the missing-day gap it draws.
- The t01 review note that "no report" text can wrap with 30 or more bars (greenrack v7.19.0, `@greenharness/greenrack-ui/charts`).

## Answer looks like

Measured in a browser on a story with 30 or more bars: the "no report" label either stays on one line or is truncated with a defined rule, and the bar geometry holds. Or a recorded decision that the chart stays at the bar counts it is designed for, with the limit in its doc comment.
