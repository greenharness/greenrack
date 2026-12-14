+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# BarChart has no missingLabel prop

## Question

`BarChart` draws the text "no report" for a missing datum and has no prop to change it. Should it take a `missingLabel` prop, defaulting to "no report", so a consumer can word the gap for its own data?

## Look at

- `BarChart`'s props in `packages/ui/src/components/Charts/` and where "no report" is written.
- The t01 review note that there is no `missingLabel` prop (greenrack v7.19.0).

## Answer looks like

A `missingLabel` prop with "no report" as its default, documented and covered by a story, or a recorded decision that the wording is fixed, with the reason in the doc comment.
