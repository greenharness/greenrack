+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# OrderedList number cell scales with the system text size

## Question

The native number cell of `OrderedList` is a fixed `sizes.listMarkerW` (26px), so "9." and "10." drift apart under a larger system text size. Scale it by `PixelRatio.getFontScale()` on native?

## Look at

- `OrderedList` native source and its stories/tests; the `listMarkerW` token.
- ui-design review of PR feat/ordered-list (2026-12-04).

## Answer looks like

A greenrack PR where the native marker cell width follows the font scale (web unchanged), with a test at font scale 1 and 2 showing "10." fits its cell, and a patch changeset.
