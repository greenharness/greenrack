+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: The text scales twice on a device, so the native number cell is `listMarkerW` times fontScale squared (greenrack PR).

iPhone 17 Pro simulator (iOS 26.5), `examples/native`, items 9, 10, 11. At the default size the list reads normally. At accessibility-medium the heading "Duro native" is about 2.8 times wider, about 1.64 squared, and "10." touches "Choose" with no gap in the f20 linear cell. react-strict-dom 0.0.55 resolves `rem` as `fontScale * 16 * value` and its native build never sets `allowFontScaling={false}`, so React Native scales the text again. Screenshots: `assets/f25-before-accessibility-medium.png` (before the fix, the list is cut off at "10.Choose") and `assets/f25-after-accessibility-medium.png` (after: "9." and "10." right-aligned with a gap before their text). Only accessibility-medium was captured after the fix; scales 1.5 and 2 are covered by the unit test (58.5 and 104). At accessibility-extra-large the whole example page is unusable, with even the heading breaking mid-word, which is the same double scaling and outside this ticket.
