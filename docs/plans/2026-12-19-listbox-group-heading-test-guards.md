---
status: active
ticket: greenrack:follow-ups/f447-listbox-group-heading-test-guards
branch: prog/follow-ups/f447-listbox-group-heading-test-guards
repos: greenrack
adrs: none
---

# Guard the native Listbox group heading test

## Goal

The native group heading carries `role="heading"` (read as a header on
native), and its source test fails loudly when the `Group`/`Empty` markers are
missing or out of order.

## Steps

1. `Listbox.native.tsx`: add `role="heading"` to the group label element.
2. `listbox-native-group-heading.test.ts`: assert `start >= 0` and `end > start`
   before slicing; assert the sliced group source holds the heading role.

## Verification

`pnpm --filter @greenharness/greenrack-ui exec vitest run test/listbox-native-group-heading.test.ts`

Expected: 3 tests pass; the third fails if `role="heading"` is removed.
Actual (`vitest run --project=unit`): 3 passed; with the role removed: 1 failed (the heading-role assertion).
