---
'@greenharness/greenrack-ui': minor
'@greenharness/greenrack-tokens': minor
---

New `OrderedList.Root` / `OrderedList.Item`: a short numbered list of text ("1. Open Settings, then Security").

- Each Item shows its number in a cell of its own, end-aligned in a cell at least 1.625em wide on the web (it grows with the text) and `sizes.listMarkerW` on native, so 9. and 10. line up (on native at the default text size: React Native scales text with the system setting and the cell does not); wrapped lines start under the text, not under the number, and a long word wraps instead of overflowing.
- Items are numbered by position from `start` (default 1); `false`, `null` and bare text are skipped, a Fragment counts as one item. `Root` takes `gap` (spacing scale, default `xs`) and `variant` (`bodySm` | `bodyMd`, default `bodyMd`). An Item outside a Root throws.
- An Item takes any node, and `aria-current` (`"step"` for a wizard's current step), which draws nothing; react-strict-dom 0.0.55 drops it on native.
- On the web the number is `aria-hidden` and the list keeps `role="list"`, so a screen reader announces the position and reads each item without its number. On native the number stays in the accessibility tree, because React Native announces no list position.

New size token `listMarkerW` (26px), the number cell's minimum width on native.
