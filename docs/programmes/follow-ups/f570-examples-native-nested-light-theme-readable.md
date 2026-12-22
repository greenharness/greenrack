+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Make the "Nested light theme" sample on the native first screen readable

## Question

On the first screen of `examples/native` (seen in f519, greenrack#434, on the iPhone 17 Pro simulator, iOS 26.5, dark mode), the "Nested light theme" sample draws dark text straight on the dark page, so it is almost unreadable. It predates f519. Which surface should sit behind the nested `ThemeProvider` so its light-theme text has its own light background, and does it then meet 4.5:1?

## Look at

- `examples/native/src/AllExports.tsx`: the "Nested light theme" sample and the `ThemeProvider` it nests.
- Whether a nested `ThemeProvider` on native paints its theme's `bg` (the web follows the active theme for its subtree) or leaves that to the caller.
- The `run` skill, for a Debug launch on the simulator in dark mode.

## Answer looks like

The sample sits on a light surface from tokens (`colors.bg` or `colors.bgCard` of the nested theme), its text measures at least 4.5:1 against it, and the simulator check in dark mode is recorded with the PR.
