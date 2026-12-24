+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Tooltip meta recommends tooltips for focus-less content

## Question

`Tooltip.meta.ts` recommends tooltips for abbreviations and truncated text. Those
often sit on elements that take no focus, so a keyboard user cannot reach the
tooltip. Change the guidance to name a focusable trigger, or to point those
cases at a visible alternative.

## Look at

- `packages/ui/src/components/Tooltip/Tooltip.meta.ts`: the usage guidance.
- `packages/ui/src/components/Tooltip/Tooltip.tsx`: the trigger and what takes focus.

## Answer looks like

The meta guidance no longer recommends a tooltip on an element that takes no
focus, for abbreviations and truncated text, and names the focusable case
instead. The change is covered by the existing meta check, or a test that the
guidance text holds the rule.
