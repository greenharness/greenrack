---
ticket: greenrack:follow-ups/f410-native-rail-drawer-title-runtime-test
status: approved
---

# A runtime test for the native Rail's `drawerTitle`

## Goal

f249 gave the native `AppShell.Rail` a `drawerTitle` (title is
`drawerTitle || aria-label`, landmark keeps `aria-label`). Only the typecheck
covers it. Pin it with a render test.

## Steps

1. Add `packages/ui/test/appshell-rail-native.test.ts`, in the style of the
   native `AppShell.Main` test: react-strict-dom and Drawer mocked to tags,
   `renderToStaticMarkup` of `AppShell.Root > AppShell.Rail`.
2. Assert: `aria-label="Main"` + `drawerTitle="Browse"` gives title "Browse"
   and landmark "Main"; absent and empty `drawerTitle` fall back to "Main".
3. Prove it red: with the line reading `{ariaLabel}` only, the first case fails.

## Verification

`pnpm --filter @greenharness/greenrack-ui test appshell-rail-native`, lint.
Test only; no changeset.

## Code review

react
