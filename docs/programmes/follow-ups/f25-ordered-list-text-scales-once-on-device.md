+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# OrderedList number and text scale once on a device

## Question

f20 made the native number cell `listMarkerW` times `fontScale`. react-strict-dom resolves `rem` as `fontScale * 16 * value` and its native build sets no `allowFontScaling={false}`, so React Native may scale the `Text` a second time: the text would grow with `fontScale` squared while the cell grows linearly, and "10." could still overflow at scale 2. Does the text scale once or twice on a device, and does "10." fit its cell at scales 1, 1.5 and 2?

## Look at

- `OrderedList` native source and `useFontScale` (greenrack#272); plan `docs/plans/2026-12-11-ordered-list-marker-font-scale.md`.
- react-strict-dom's native `rem` resolution and `Text` props.
- `examples/native` on an iOS simulator with the system text size set to each scale.

## Answer looks like

Simulator screenshots of an OrderedList with items 9 and 10 at scales 1, 1.5 and 2. Either a note that the text scales once and "10." fits (ticket closed with no code), or a greenrack PR that removes the double scaling (or sizes the cell to match it), with a test and a patch changeset.
