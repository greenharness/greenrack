+++
type = "task"
mode = "hitl"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# RadialMenu is checked on real iOS, Android, macOS and Windows hardware

## Question

`RadialMenu` (greenrack-ui 7.20.0, greenrack#309) was checked only with emulated touch and pointer in a Chromium browser. Does it behave on real devices: the 500 ms long-press with its 8 px slop, a flick past the 24 px dead zone, the right-press open, viewport clamping near the screen edges, and no clash with the platform's own long-press or context menu, on iOS, Android, macOS and Windows?

## Look at

- The `RadialMenu` stories and the schema-studio ticket t55's Resolution (`docs/programmes/schema-studio/t55-greenrack-radial-menu.md` in schema-studio).
- The iOS simulator proof of f31 for a way to drive a device.

## Answer looks like

A short table of device, input and observed result for each of the four platforms, with a ticket for each deviation found.

## Handoff

held: needs physical iOS, Android, macOS and Windows devices; a person with the hardware fills the table (an iOS simulator run on WebKit gives partial evidence, but does not answer the real-hardware question).
