+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Remove the nested VirtualizedList warning from `examples/native` in development

## Question

f515 (greenrack#429) saw a LogBox error in the Debug build of `examples/native` on the iOS simulator: "VirtualizedLists should never be nested inside plain ScrollViews with the same orientation". It points at a list inside a ScrollView in `src/AllExports.tsx` or `app/bench.tsx`, which f515 did not check. It does not stop rendering. Which list nests, and can it stop nesting without changing what the screen shows?

## Look at

- `examples/native/src/AllExports.tsx` and `examples/native/app/bench.tsx`: the ScrollView that holds a list of the same orientation.
- The LogBox message in a Debug launch on the iOS simulator (the `ios-simulator` MCP tools, and the `run` skill).

## Answer looks like

The warning is gone from a Debug launch of the first screen and the bench route, with the list either un-nested or its ScrollView changed to a non-scrolling container. The PR names the component that nested and records the simulator check.

## Resolution

gist: `VirtualList` on the first screen of `examples/native` nested in the page's `ScrollView`; it now sits beside it, and the LogBox error is gone.

`VirtualList` (a `FlatList`) was the one that nested: `src/AllExports.tsx` rendered it inside the `ScrollView` of `app/index.tsx`. `app/bench.tsx` nested nothing. The list moved to `app/index.tsx`, below the `ScrollView`, with the same rows, 40px cap and inset. What the screen shows is the same, except that the list now stays at the foot instead of scrolling with the page.

Checked in a Debug launch on the iPhone 17 Pro simulator (iOS 26.5): one error before, none after on the first screen and on `/bench`; list and page scroll independently (scrolled through the debugger, not by touch). Plan: `docs/plans/2026-12-22-native-example-unnest-list.md`.
