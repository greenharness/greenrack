---
status: approved
ticket: greenrack:follow-ups/f451-listbox-native-group-heading-level
branch: prog/follow-ups/f451-listbox-native-group-heading-level
repos: greenrack
adrs: none
---

# Record why the native Listbox.Group heading carries no level

## Goal

The native group heading carries the level the web heading implies, or the ticket records why none is needed.

## Findings

- Web `Listbox.Group` label is a plain div named via `aria-labelledby`: no heading role, so no level.
- react-strict-dom 0.0.55 native forwards `role` to the RN `role` prop (RN maps `heading` to the iOS header trait) and accepts `aria-level` but maps it to nothing; RN 0.81 has no level prop. A level cannot be carried.

## Phases

1. Test asserts the native heading is `role="heading"` with no `aria-level` (web implies none); comment in `Listbox.native.tsx` says why.
2. Ticket Resolution; the simulator tree check is filed as a leftover.

## Verification

`pnpm test:unit -- --run`

Expected: every unit test passes, including the 4 of `test/listbox-native-group-heading.test.ts` (`names no level` among them). The per-file `pnpm --filter @greenharness/greenrack-ui exec vitest run test/listbox-native-group-heading.test.ts` fails the token-equality test, which needs the root unit project's transform. Actual: the listbox file passes in the unit project (`pnpm test:unit`: 1146 passed); the 1 to 2 failures are flaky packages/cli tests, untouched here.
