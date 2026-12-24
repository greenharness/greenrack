+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Tooltip story puts the info on a Badge that takes no focus

## Question

The `WithBadge` Tooltip story puts its information on a `Badge`, which takes no
focus, so a keyboard user cannot reach the tooltip (WCAG 2.1.1). Move the
trigger to a focusable control, or drop the story's focus claim, and say which.

## Look at

- `packages/ui/src/components/Tooltip/Tooltip.stories.tsx`: the `WithBadge` story.
- `packages/ui/src/components/Tooltip/Tooltip.tsx`: how `Trigger` wraps its child.
- `packages/ui/src/components/Tooltip/Tooltip.meta.ts`: the guidance on what a tooltip is for (see the sibling ticket).

## Answer looks like

Either the story's trigger is a focusable control and an interaction test
reaches the tooltip with Tab, or the story no longer offers a tooltip on
non-focusable content. The change names the choice and why.
