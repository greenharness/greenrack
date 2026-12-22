+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Swipe the list and the page on the first screen of `examples/native` by touch

## Question

f519 (greenrack#434) moved `VirtualList` below the page's `ScrollView` in `examples/native/app/index.tsx` and checked that both scroll independently, but only through the debugger: `idb ui swipe` fails on the iPhone 17 Pro simulator (iOS 26.5) with "No Legacy HID port found". How can a touch swipe be injected on this simulator, and do the list and the page then scroll independently to their ends under a real swipe?

## Look at

- `idb ui swipe` and its "No Legacy HID port found" error on iOS 26.5; the `ios-simulator` MCP tools; `xcrun simctl io` and any other touch path the host has.
- `examples/native/app/index.tsx`: the `ScrollView` and the `VirtualList` below it.
- The `run` skill, for a Debug launch of `examples/native`.

## Answer looks like

A touch injection path that works on this simulator, recorded with its command, and a swipe on the list and one on the page of the first screen, each scrolling to its end without moving the other. The Resolution names the tool and simulator, and the PR if a change was needed.
