---
status: approved
branch: prog/follow-ups/f232-greenrack-main-landmark-native-test-and-red-proof
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/f232-greenrack-main-landmark-native-test-and-red-proof
---

# Test the native AppShell.Main keeps one main under a PageShell

## Goal

greenrack#299 has no test for the native `AppShell.Main` provider. Add a unit
test and record a red run with the provider stubbed.

## Plan

- `packages/ui/test/appshell-main-native.test.ts`: render `AppShell.Root` >
  `Main` > `PageShell` to static markup with react-strict-dom mocked to plain
  tags; assert one `<main`. A control renders a PageShell alone and asserts one.
- Red proof: replace the provider in `AppShell.native.tsx` with its children,
  run the test (expect 2 `main`), restore. Record the run in the PR.

- `vitest.config.ts` (unit project): a `resolveId` plugin sends
  `shared/safeArea`, imported from `packages/ui/src/`, to `safeArea.native.ts`:
  Node has no `.native` platform extension and there is no `safeArea.ts`.

## Verification

`pnpm test:unit` on the new file green; red with the provider stubbed.

## Results

- `pnpm vitest --project=unit run packages/ui/test/appshell-main-native.test.ts`:
  2 passed.
- Provider stubbed in `AppShell.native.tsx` (`<>{children}</>`): the test is
  red, `AssertionError: expected 2 to be 1`; restored.
- Provider stubbed in `AppShell.tsx`: `pnpm vitest --project=storybook run
packages/ui/src/components/AppShell/AppShell.stories.tsx` fails `Page Shell
In Main` ("to have a length of 1 but got 2"), 34 others pass; restored.
