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

1. Add `packages/ui/test/appshell-rail-native.test.ts`, in the style of f232's
   native `AppShell.Main` test (greenrack#314): react-strict-dom and Drawer mocked to tags,
   `renderToStaticMarkup` of `AppShell.Root > AppShell.Rail`.
2. Assert: `aria-label="Main"` + `drawerTitle="Browse"` gives title "Browse"
   and landmark "Main"; absent and empty `drawerTitle` fall back to "Main".
3. Prove it red: with the line reading `{ariaLabel}` only, the first case fails.

4. `vitest.config.ts`: the unit project gets the `resolve-safe-area-native`
   plugin, because `AppShell.native.tsx` imports `shared/safeArea`, which only
   exists as `safeArea.native.ts`. It is byte-identical to f232's hunk
   (greenrack#314), so whichever merges second takes the duplicate away.

## Verification

`pnpm exec vitest run packages/ui/test/appshell-rail-native.test.ts` from the
repo root. Green: 3 of 3 pass. Red (line 134 reading `{ariaLabel}` only):
case 1 fails, "Browse" expected and "Main" rendered; cases 2 and 3 pass.
Test only; no changeset.

## Code review

react
