+++
type = "task"
mode = "afk"
status = "open"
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
