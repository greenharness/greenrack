+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: the native group heading names no level, because the web label implies none and react-strict-dom accepts `aria-level` on native but maps it to nothing.

- The web `Listbox.Group` label is a plain div named by `aria-labelledby`, with no heading role and no level. The native heading therefore has no level to match.
- react-strict-dom 0.0.55 native passes `role` through to React Native's `role` prop, where `heading` maps to the iOS header trait. It accepts `aria-level` but maps it to nothing, and React Native 0.81 has no level prop, so a level could not be carried anyway.
- `listbox-native-group-heading.test.ts` now asserts the native `Group` has no `aria-level` and the web `Group` no heading role. A comment on `Group` records why.
- The iOS simulator accessibility-tree check was not run (the simulator MCP did not connect). The ticket session files nothing: the fold files it (see the report's leftovers). The double announcement stays with f448.

decided-by: agent (ADR-0080)
