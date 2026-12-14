+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# BarChart applies styles.root to both its wrapper and its vertical drawing

## Question

`BarChart` applies `styles.root` to the wrapper and also to the vertical drawing, so a style meant for the outer box reaches the bars too. Should `styles.root` style only the wrapper, with the drawing taking its own style slot, and what does a consumer that already sets `styles.root` for the vertical drawing rely on?

## Look at

- `BarChart` in `packages/ui/src/components/Charts/` (the `charts` subpath, shipped in v7.19.0).
- The `styles` prop of `BarChart` and its story, and the vertical drawing's markup.

## Answer looks like

Either `styles.root` styles the wrapper alone, with a named slot for the drawing and a story that shows both, or a recorded decision that the double application stays, with the prop's doc comment saying so. Measured in a test or a story play function.
