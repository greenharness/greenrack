+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Pointer can move onto the web Tooltip bubble (WCAG 1.4.13)

## Question

The web `Tooltip` popup has `pointerEvents: 'none'` and hides on pointer leave, so
the pointer cannot move onto the bubble to read or select its text. WCAG 1.4.13
(Hoverable) asks for that. It was a non-goal of the Tooltip Escape plan, so it was
not built there.

## Look at

- `packages/ui/src/components/Tooltip/styles.css.ts:44`: `pointerEvents: 'none'` on the popup.
- `packages/ui/src/components/Tooltip/Tooltip.tsx`: the pointer-leave hide.
- WCAG 1.4.13 (Content on Hover or Focus): the Hoverable and Persistent criteria.

## Answer looks like

The pointer can move from the trigger onto the bubble and the bubble stays shown while
the pointer is over it, and it hides once the pointer leaves both. A test covers the move
from trigger to bubble.
