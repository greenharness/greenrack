+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The native Rail's `drawerTitle` has typecheck cover only

## Question

decisions f249 (greenrack#336) gave the native `AppShell.Rail` the same `drawerTitle` prop as the web one: the drawer title is `drawerTitle || aria-label`, and the landmark keeps `aria-label`. On native, only the typecheck covers it. No test renders the native Rail to check that the drawer title and the landmark's accessibility label stay two separate values. What native test would pin this?

## Look at

- `Rail` in `packages/ui/src/components/AppShell/AppShell.native.tsx`: the `Drawer.Title` and the landmark's label.
- The existing native tests under `packages/ui/src` (for example `text-native.test.ts`) and how they render a component or read its props.
- greenrack#314 (f232, the native `AppShell.Main` test), which is in flight and may set the pattern.

## Answer looks like

A native test that renders `AppShell.Rail` with `aria-label="Main"` and `drawerTitle="Browse"` and asserts the landmark label "Main" and the drawer title "Browse". It also asserts the fallback to `aria-label` when `drawerTitle` is absent or empty, and it fails when the native line reads `aria-label` only.

## Resolution

status closed: `packages/ui/test/appshell-rail-native.test.ts` renders the native `AppShell.Rail` (react-strict-dom and Drawer mocked to tags) and asserts the drawer title and the landmark label as two values: "Browse" and "Main", with the fallback to "Main" when `drawerTitle` is absent or empty. Red proof: with the line reading `{ariaLabel}` only, the first case fails. `vitest.config.ts` gets the same safeArea resolver plugin as f232 (greenrack#314) so the native AppShell loads in Node.

gist: a native Rail render test pins `drawerTitle` apart from the landmark label, red when the line reads `aria-label` only.
