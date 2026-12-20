+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: the iOS accessibility tree does not show the header trait on the native `Listbox.Group` label: it reads as `AXStaticText`, not `AXHeading`.

- Run on the iPhone 17 Pro simulator (iOS 26.5), the `examples/native` app built with `expo run:ios` and served by Metro. `PickerDemo`'s bare `Listbox` now wraps its options in `<Listbox.Group label="Numbers">` so the example renders one.
- `ui_describe_all` returns the label `Numbers` as `type: StaticText`, `role: AXStaticText`, `role_description: "text"`. The same tree reports `Duro native`, `Prose` and `Panel` (real headings) as `AXHeading`. The options below it are `AXButton`s ("One", "Two").
- Likely cause, not proven by a change: the label is `html.div role="heading"`, a React Native `View`. React-strict-dom passes `role` through, but a `View` is not an accessibility element unless it is `accessible`, so iOS exposes its text child, which carries no role. The real headings are `Text` elements. A fix (render the label as a text element, or mark it accessible, then re-read the tree) is not made here; the fold files it from this session's leftovers.
- The source test (`listbox-native-group-heading.test.ts`) still holds: it asserts the prop `role="heading"` is passed, which is true; the device does not honour it on a `View`.
- `pnpm typecheck:native` exits 0 (no output) with the example change.
- decided-by: agent (ADR-0080): the example keeps the Group so the check can be repeated.
