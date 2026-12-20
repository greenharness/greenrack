+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The native Listbox.Group label shows a header trait in the iOS simulator

## Question

f451 settled that the native `Listbox.Group` heading names no level (greenrack#389), but its iOS simulator accessibility-tree check was not run: the simulator MCP did not connect. Does the group label show the header trait in the simulator's accessibility tree? Found in f451.

## Look at

- `packages/ui/src/components/Listbox/Listbox.native.tsx`, the `Group` heading.
- The `ios-simulator` MCP `ui_describe_all` on a screen that renders a grouped `Listbox`.
- f451's Resolution (react-strict-dom 0.0.55 passes `role` to React Native's `role` prop).

## Answer looks like

The accessibility tree of the booted simulator, with the group label's traits recorded. The double announcement stays with f448.
