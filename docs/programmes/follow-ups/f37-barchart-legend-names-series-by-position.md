+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# BarChart's legend numbers name series by position, not by label

## Question

The visible legend of `BarChart` names each series by its position in the `series` array rather than by its `label`, so a reader cannot match a legend number to a named series in words. The design asks for a visible legend that names each series in words. Should the legend name every series by its `label`, and what does a series without a label show?

## Look at

- The legend row of `BarChart` in `packages/ui/src/components/Charts/` (vertical orientation as built, and the row orientation).
- The `series: {key, label, tone}` shape and its use in the story.

## Answer looks like

A legend that names each series by its `label` in both orientations, checked by a play test that reads the legend text, or a recorded decision that numbers stay, with the reason in the doc comment.
