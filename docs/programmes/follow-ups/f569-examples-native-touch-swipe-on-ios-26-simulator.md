+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: AXe 2.3.0 swipes by touch on the iOS 26.5 simulator where `idb ui swipe` fails; on the first screen of `examples/native` the list and the page each scroll to both ends without moving the other.

Tool: [AXe](https://github.com/cameroncooke/AXe) 2.3.0 (`brew install cameroncooke/axe/axe`), installed on the laptop. Simulator: iPhone 17 Pro, iOS 26.5, Xcode 26.5, a 402 × 874 point screen. `idb ui swipe` (idb-companion 1.1.8) still fails there with "No Legacy HID port found".

```sh
U=<simulator udid>
# the list: its 40 pt band at the foot
axe swipe --start-x 120 --start-y 835 --end-x 120 --end-y 715 --duration 0.5 --udid $U  # towards Row 4
axe swipe --start-x 120 --start-y 808 --end-x 120 --end-y 868 --duration 0.5 --udid $U  # towards Row 1
# the page
axe swipe --start-x 200 --start-y 700 --end-x 200 --end-y 200 --duration 0.3 --udid $U  # towards its end
axe swipe --start-x 200 --start-y 200 --end-x 200 --end-y 750 --duration 0.3 --udid $U  # towards its top
```

Coordinates are in points, and both ends of a swipe must be on screen: AXe refuses the whole input otherwise ("The input was refused").

Checked in a Debug launch from current main, by screenshot:

- Four list swipes: Row 1 to Row 4, the page unmoved. More swipes back: Row 1, the page unmoved at its end.
- Ten page swipes: the page reached its end and three more changed nothing, the list unmoved at Row 4.
- With the list left between Row 1 and Row 2, twelve swipes back: the page reached its top, the list unmoved.

No code change was needed. The LogBox warning toast covers the list after a Debug launch; dismiss it first (`axe tap -x 370 -y 812 --udid $U`).

On this laptop, when it is already loaded, the booted simulator pushes the load average into the hundreds: `simctl launch` and `simctl shutdown` then take many minutes.
