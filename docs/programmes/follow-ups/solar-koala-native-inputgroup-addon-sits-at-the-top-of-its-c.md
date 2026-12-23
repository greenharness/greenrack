+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Native InputGroup addon sits at the top of its cell

## Question

On the first screen of `examples/native`, the `@` addon of the "In a group" input sits at the top of its cell instead of centred on the input text. It is `InputGroup.Addon` on native (`examples/native/src/AllExports.tsx:172`). It predates f570 and shows in both of its screenshots (iPhone 17 Pro simulator, iOS 26.5, dark appearance). Which alignment on the native addon centres it on the input text, and does it hold at the default and a scaled system font?

## Look at

- `examples/native/src/AllExports.tsx` around line 172: the "In a group" sample and the addon it renders.
- The native `InputGroup` and `Addon` source in `packages/ui`: how the addon is laid out beside the input in its row.
- The `run` skill, for a Debug launch on the simulator.

## Answer looks like

The `@` addon is vertically centred on the input text in a Debug launch on the iPhone 17 Pro simulator, at the default font size and at one larger text size. The before and after screenshots are recorded with the PR, and the web rendering of `InputGroup` is unchanged.

## Resolution
