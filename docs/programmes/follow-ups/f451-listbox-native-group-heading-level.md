+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The native Listbox.Group heading names its level

## Question

f447 gave the native `Listbox.Group` label `role="heading"` (greenrack#383). It carries no `aria-level`, and no check confirmed that react-strict-dom maps `role="heading"` to the native header role on iOS and Android. Found in f447.

## Look at

- `packages/ui/src/components/Listbox/Listbox.native.tsx`, the `Group` heading.
- react-strict-dom's native `role` and `aria-level` handling.
- `packages/ui/test/listbox-native-group-heading.test.ts`.

## Answer looks like

The native group heading carries the level the web heading implies (or the ticket records why none is needed), its test asserts it, and the iOS simulator accessibility tree shows a header trait on the label. The double announcement stays with f448.
