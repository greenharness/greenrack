+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: the pulse runs and stops under reduced motion; the `bgInset` placeholder is 1.05 to 1.14:1 against its card in every theme, left as a quiet decorative wash, no fix.

Measured in Chrome (headless) on the `Components/Skeleton` default story at Storybook, 2026-12-15:

- **Pulse, no preference**: each of the 5 placeholders has one running animation, 1500 ms, infinite; `currentTime` advanced 3599.8 to 3999.9 ms over 400 ms and opacity moved 0.51 to 0.79.
- **Pulse, `prefers-reduced-motion: reduce`**: `getAnimations()` is empty; computed `animation-duration` is 1e-05s, iteration count 1, opacity stays 1 across two samples 400 ms apart. The placeholder is still.
- **Contrast of the placeholder against `bgCard`** (full opacity / at the 0.5 trough, blended): light `#f0f0f0` on `#f5f5f5` about 1.05 / 1.02 (hand-calculated); dark `#0a0a0a` on `#1a1a1a` 1.14 / 1.08; high-contrast `#0a0a0a` on `#111111` 1.05 / 1.03. Against the bare story surface it is 1.14 (light), 1.03 (dark), 1.06 (high-contrast).
- None reaches 3:1. The placeholder is `aria-hidden` and carries no information, so it is a decorative wash, not a control or a state; WCAG 1.4.11 does not ask 3:1 of it. No token or code change was made: raising it would turn a loading hint into a heavy grey block. Reopen with a higher-contrast `bgInset` only if a consumer finds it invisible on a real screen (notably light, 1.05:1).
- Not measured: the keyframe minimum read directly (opacity seen down to 0.51), and the light-theme ratio by script.
- Sources: the reduced-motion cut is the global reset in `packages/ui/src/global-reset.css`, not a Skeleton rule; `aria-hidden` is set in `packages/ui/src/components/Skeleton/Skeleton.tsx`. Method: Storybook `iframe.html?id=components-skeleton--default` with `&globals=backgrounds.value:<theme>`, `document.getAnimations()` and computed styles through the `browser-check` agent; no screenshots kept.
