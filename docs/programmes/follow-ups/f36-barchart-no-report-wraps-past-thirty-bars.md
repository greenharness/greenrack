+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

Fixed in PR #317 (merged as 6a214a6f). In vertical charts the "no report" label stays on one line and is clipped to its slot when it is wider (30 or more bars at typical widths); it auto-centres when it fits and clips from its end when it overflows. The gap's dashed outline and the data table keep the missing day and its text available. Row charts are unchanged. Measured in Chromium: the story fails before the fix (label 36px against a one-line bound of 19px) and passes after (4 of 4 BarChart stories).

gist: the vertical "no report" label stays on one line and clips to its slot; PR #317 (6a214a6f).
