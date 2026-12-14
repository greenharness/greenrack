+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# A pinned island inside a system follower still paints the follower's canvas

## Question

greenrack#289 (`91c25d15`) makes a server-rendered page under a light OS paint the light page canvas first when its `ColorModeProvider` follows `system`. The f61 Resolution's Fog records that a pinned island inside a system follower still paints the follower's canvas. Should a pinned island nested in a system follower paint its own canvas, and if so how is that rule scoped without raising the specificity of the page canvas rule?

## Look at

- The f61 Resolution, Fog paragraph (greenrack#289).
- The `@media (prefers-color-scheme: light)` canvas rule in `dist/vars.css`, whose selector `body:has(:where([data-theme='dark'][data-gr-scheme='system']))` keeps it at plain `body` specificity.
- `ColorModeProvider` and its `data-gr-scheme` attribute in `packages/ui/src/components/ColorMode/`.

## Answer looks like

A pinned island nested inside a system follower paints its own canvas under a light OS, measured in Chromium on the built `vars.css` as the f61 Resolution measured the top-level cases; or a recorded decision that the canvas stays the follower's, with the `defaultPreference` doc comment saying so.
