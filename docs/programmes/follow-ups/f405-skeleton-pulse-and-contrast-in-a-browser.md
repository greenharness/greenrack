+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Skeleton's pulse and `bgInset` contrast are not checked in a browser

## Question

`Skeleton` shipped in greenrack#324 (f402) without a rendered check: its plan declared no browser check, and the implementation reviewer asked for one by hand. Does the web pulse run, stop under reduced motion, and does the `bgInset` placeholder hold enough contrast against the card in the light, dark and high-contrast themes?

## Look at

- `Skeleton` in `packages/ui/src/components/Skeleton/` and its story.
- `duration.pulse` (1500ms) added to the tokens in greenrack#324.
- The `browser-check` agent, with `prefers-reduced-motion` emulated both ways.

## Answer looks like

Measured facts from a real browser: the animation's play state with and without reduced motion, and the placeholder's contrast ratio against its card per theme. A fix PR when a theme falls short, else a note in the ticket's Resolution.
