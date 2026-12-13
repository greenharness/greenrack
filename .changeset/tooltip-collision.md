---
'@greenharness/greenrack-ui': minor
---

`Tooltip` stays whole near a clipping edge. The popup renders in the ThemeProvider portal at fixed coordinates measured from the trigger: it flips to the opposite side when the requested one does not fit (a left or right tooltip with room on neither side goes above or below), is clamped into the viewport, and re-measures on scroll and resize. Before, it was positioned inside the trigger's wrapper, so `AppShell` page mode (`overflow-x: clip` on Main) or any `overflow: hidden` ancestor cut it. It now sits on `layers.popup`, above a Dialog, Popover or Menu it opens from; text wider than the screen wraps instead of running off it; and it is hidden while its trigger is scrolled out of the viewport.
