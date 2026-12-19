+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The native Listbox.Group heading test has no role assertion and no marker guard

## Question

`packages/ui/test/listbox-native-group-heading.test.ts` checks the native group heading's style but not its header role, and it slices the source between the `function Group(` and `function Empty(` markers with `indexOf` and no guard. A rename or reorder of those functions, or a missing marker, makes the slice empty or wrong and the test can pass without checking the heading. Found in f441 by the plan review (game-ux) and the code review (typescript).

## Look at

- `packages/ui/test/listbox-native-group-heading.test.ts`, the `indexOf` slice near line 50.
- `packages/ui/src/components/Listbox/Listbox.native.tsx`, the `Group` heading and its role.

## Answer looks like

The test asserts that the native group heading carries its header role, and it fails loudly when a marker is missing or out of order (`start >= 0` and `end > start`), so a rename shows up as a failure, not a pass.

## Resolution

gist: the native Listbox group heading carries `role="heading"`, and its source test asserts that role and fails when the `Group` or `Empty` marker is missing or out of order.
