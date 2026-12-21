+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The native Listbox.Group label's iOS tree was not re-read after the span change

## Question

f467 (greenrack#414) rendered the native `Listbox.Group` label as an `html.span` (a React Native `Text`), but the iOS simulator tree was not re-read: the installed dev client showed "No script URL provided" when pointed at a Metro served from a worktree, so `Numbers` never rendered with the new code. The last tree read (f456, before the change) shows `AXStaticText`. With a dev client that loads a worktree bundle (or a bundle from `main` after the merge), does `Numbers` read as `AXHeading`? If it still reads as `AXStaticText`, does marking the label `accessible` give `AXHeading`?

## Look at

- `packages/ui/src/components/Listbox/Listbox.native.tsx`, the `Group` heading.
- `packages/ui/test/listbox-native-group-heading.test.ts`, which asserts the span shape.
- `examples/native`, `PickerDemo`, which renders a `Listbox.Group` labelled `Numbers`.
- f456 and f467 Resolutions, for the tree read and the dev-client failure.

## Answer looks like

The simulator tree read on the code of `main` shows `Numbers` as `AXHeading`, and the Resolution says so. If it reads `AXStaticText`, the label is marked `accessible`, the source test asserts it, and the tree is read again. The double announcement stays with f448.
