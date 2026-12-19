+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: yes; `AppShell.Rail` takes `onDrawerExitComplete` on web and native (greenrack#352, released in v7.21.0), and the web Rail refocuses Menu at exit complete when focus was lost.

- The prop forwards to the phone drawer's `Drawer.Root onExitComplete`. It fires once per open and close cycle, after the exit, for the close button, Escape, the scrim, a Rail item calling `close` and widening past the collapse point; never for a drawer that was not open.
- Focus: the Drawer's own hand-back left focus on `body` when the exit ended, so the web Rail refocuses Menu inside its exit-complete handler, before the consumer's callback, only when focus is on `body` or nothing. A view the app focused keeps it; after widening Menu is hidden and focus stays on `body`.
- Eight AppShell exit stories cover it; without the refocus four failed with `document.activeElement` on `body`.
- Released: v7.21.0 (release run 50453089610, `conclusion` success) contains #352 and the modal Drawer Tab trap `6487d50c`; the published `dist/components/AppShell/AppShell.d.ts` declares `onDrawerExitComplete`.
- Follow-up already filed: f425, the widen story timing out at the 1 s `waitFor` in CI.
