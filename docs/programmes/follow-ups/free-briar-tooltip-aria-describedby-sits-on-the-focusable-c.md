+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Tooltip aria-describedby sits on the focusable control

## Question

The web `Tooltip`'s `aria-describedby` is on the wrapper `div`, not on the focusable
trigger, so a screen reader may not read the tooltip when focus reaches the control.
Found while reading the code for the Tooltip Escape ticket (greenrack#449).

## Look at

- `packages/ui/src/components/Tooltip/Tooltip.tsx`: `Trigger` and where `aria-describedby` is set.
- An existing Tooltip story and its browser test, to extend with an accessible-description assertion.

## Answer looks like

The element that receives focus carries `aria-describedby` pointing at the tooltip's
id while the tooltip is shown, and a test asserts the trigger's accessible description
after focus. The wrapper no longer carries it.
