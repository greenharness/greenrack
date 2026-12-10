+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: native OrderedList number cell is `listMarkerW` times the system font scale (`useWindowDimensions().fontScale`), web unchanged (greenrack PR).

Yes: the cell scales. A `useFontScale` hook (1 on the web, `fontScale` on native) feeds a dynamic `markerNative(minWidth)` style; tests at scale 1 (26) and 2 (52) and a real-hook test; patch changeset `ordered-list-marker-font-scale`. Plan: `docs/plans/2026-12-11-ordered-list-marker-font-scale.md`. A device check at larger text sizes is not done here.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f20-ordered-list-marker-scales-with-font.md
