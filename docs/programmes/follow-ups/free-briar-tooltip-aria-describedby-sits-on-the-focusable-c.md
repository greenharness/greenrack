+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: The focusable control inside a web Tooltip.Trigger carries the shown tooltip's id in `aria-describedby`; the wrapper never does.

While the tooltip is open, `Tooltip.Trigger` adds the tooltip's id to
`aria-describedby` on each focusable control inside it, after the ids the
control already had, and removes only that id when it closes. A child that takes
no focus (a `Badge`, a disabled button) gets no description. Stories
`EscapeDismisses` (accessible description after focus), `KeepsOwnDescription`
and `Default` cover it; all three fail without the change. Plan:
`docs/plans/2026-12-24-tooltip-describes-focusable-control.md`.
