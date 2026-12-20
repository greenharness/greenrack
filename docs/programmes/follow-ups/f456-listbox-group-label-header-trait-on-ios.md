+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The native Listbox.Group label shows the header trait on iOS

## Question

f451 (greenrack#389) left the native `Listbox.Group` label as `role="heading"` with no level. react-strict-dom 0.0.55 passes `role` through to React Native's `role` prop, where `heading` maps to the iOS header trait, but no run has read the trait off a device or simulator. The simulator check f451 planned was not done: the ios-simulator MCP server did not connect in that session. Does the iOS accessibility tree show the header trait on the group label?

## Look at

- `packages/ui/src/components/Listbox/Listbox.native.tsx`, the `Group` heading.
- The native example that renders a `Listbox.Group` (the `command-palette` recipe or the native example app).
- `packages/ui/test/listbox-native-group-heading.test.ts`, for the assertion the ticket already has.

## Answer looks like

Run the native example on the iOS simulator (retry the ios-simulator MCP server first) and read the accessibility tree of a `Listbox.Group` label. The label carries the header trait. If it does not, record what the tree shows and file the mismatch as its own follow-up. The double announcement stays with f448.
