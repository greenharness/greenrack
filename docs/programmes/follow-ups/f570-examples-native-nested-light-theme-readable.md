+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: The sample sits in a `Card` inside its nested light `ThemeProvider`; in dark mode its text went from 1.10:1 to 15.96:1.

The surface is the nested theme's `colors.bgCard`, painted by an `outlined` `Card` in `examples/native/src/AllExports.tsx`. On native only the outermost `ThemeProvider` paints its canvas: a nested one sets tokens and the text colour, and the caller supplies the surface, as `DialogDemo.tsx` does. No published package changed.

Measured on screenshots of a Debug launch (iPhone 17 Pro simulator, iOS 26.5, dark appearance), from solid glyph and flat background pixels:

|        | Text              | Behind it                          | Contrast |
| ------ | ----------------- | ---------------------------------- | -------- |
| Before | `rgb(26, 26, 26)` | `rgb(15, 15, 15)`, the dark canvas | 1.10:1   |
| After  | `rgb(26, 26, 26)` | `rgb(245, 245, 245)`, the card     | 15.96:1  |

The page around the card stays dark.
