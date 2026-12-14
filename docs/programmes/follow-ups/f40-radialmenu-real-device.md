+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# RadialMenu has no check on real devices

## Question

`RadialMenu` (greenrack 7.20.0, PR #309) was checked with emulated touch and pointer only, in a Chromium browser. Does the long-press open, the flick pick and the viewport clamp behave the same on real iOS, Android, macOS and Windows hardware?

## Look at

- `RadialMenu` in `packages/ui/src/components/RadialMenu/` and its stories, plus the geometry tests in `packages/ui/test/radial-geometry.test.ts`.
- The Resolution of schema-studio's t55 (PR #62): the opening rules (right press, 500 ms touch and pen hold, 8 px slop, 24 px dead zone) and the 360x640 clamp.

## Answer looks like

A recorded pass or fail on each of the four platforms for: a right press or long-press opening the ring, a flick past the dead zone picking an item, touch and pen reaching the ring without the page scrolling, and the ring staying inside the viewport at 360x640. Any miss filed as its own follow-up, with the capture beside it under `docs/programmes/follow-ups/assets/`.
