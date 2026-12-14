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

## Verification

`pnpm test:unit` on the new file green; red with the provider stubbed.
