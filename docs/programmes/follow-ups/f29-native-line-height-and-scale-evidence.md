+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Native text scale: measure `lineHeight` and capture the screenshots f27 lacked

## Question

f27 found by reading react-strict-dom and the token files, with no on-device capture: the installed `examples/native` build launched blank because no Metro bundle was served. Does React Native scale a numeric `lineHeight` again on top of react-strict-dom's `rem` resolution, and does the `examples/native` heading break mid-word at accessibility-extra-large because of the doubled `fontSize`?

## Look at

- `examples/native` served through Metro on the iOS simulator, system text size at accessibility-medium and accessibility-extra-large.
- The four `rem` line heights `lineHeight1`..`lineHeight4` in `packages/tokens/src/tokens/typography.css.ts`.
- The Resolution of f27 (greenrack#281).

## Answer looks like

Screenshots in `docs/programmes/follow-ups/assets/` at both sizes, and a measured line box height against the `lineHeight` value at each scale. The Resolution says whether `lineHeight` is scaled once or twice, so f28's fix covers it or leaves it.

## Resolution
