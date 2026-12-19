+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# `AppShell.Rail` does not report the end of its drawer exit

## Question

`Drawer.Root` has `onExitComplete` (since v7.13.0), but `AppShell.Rail` builds its phone drawer itself and does not pass it on. A consumer whose Rail item closes the drawer and then opens a dialog (social-planner f123, "+ Add link") cannot know when the drawer is gone, so it would guess with a `requestAnimationFrame`. Should `AppShell.Rail` take an `onDrawerExitComplete` prop that forwards to the Drawer, on web and native?

## Look at

- `Rail` in `packages/ui/src/components/AppShell/AppShell.tsx` and `AppShell.native.tsx`: the `<Drawer.Root anchor="left" open={open} onOpenChange={setOpen}>` line.
- `useExitComplete` and `Drawer/DrawerExitComplete.stories.tsx`: the Drawer's own exit-complete and its stories.
- The plan `docs/plans/2026-12-19-appshell-drawer-exit-complete.md`.

## Answer looks like

`AppShell.Rail` takes an optional `onDrawerExitComplete` that fires once per open and close cycle, after the exit, on every way of closing and never when the drawer was not open. Stories fail on the old code. The Menu button holds focus when it fires, or the plan's fallback applies.
