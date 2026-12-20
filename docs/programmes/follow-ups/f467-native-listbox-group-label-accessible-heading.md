+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The native Listbox.Group label is read as plain text on iOS

## Question

f456 read the iOS accessibility tree of the `examples/native` app: the `Listbox.Group` label `Numbers` is `AXStaticText`, while real headings (`Prose`, `Panel`) are `AXHeading`. The label is an `html.div role="heading"`, a React Native `View`, which is not an accessibility element unless it is `accessible`, so iOS exposes its text child without a role (the cause is a reading, not proven). Does rendering the label as a text element, or marking it accessible, give `AXHeading`?

## Look at

- `packages/ui/src/components/Listbox/Listbox.native.tsx`, the `Group` heading.
- `packages/ui/test/listbox-native-group-heading.test.ts`, which only asserts the `role="heading"` prop.
- `examples/native`, `PickerDemo`, which now renders a `Listbox.Group` labelled `Numbers` (f456, greenrack#401).
- f456's Resolution, for the tree it read.

## Answer looks like

The change is made, the iOS simulator tree read again shows `Numbers` as `AXHeading`, and the source test asserts the new shape. The double announcement stays with f448.
