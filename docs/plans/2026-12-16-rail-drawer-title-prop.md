---
ticket: decisions:follow-ups/f249-greenrack-drawer-title-vs-landmark-label
status: approved
---

# `AppShell.Rail`: the drawer's title apart from the landmark's name

## Goal

`AppShell.Rail`'s `aria-label` is also the phone drawer's visible title, so a
rail named "Main" would title the drawer "Main", and "Navigation" makes screen
readers say "Navigation navigation" (f153's accepted cost). Two values, one
default that keeps today's rendering.

## Steps

1. `AppShell.tsx` and `AppShell.native.tsx`: `Rail` takes an optional
   `drawerTitle`. The drawer title shows `drawerTitle ?? aria-label`; both
   `nav` elements keep `aria-label`.
2. `AppShell.meta.ts`: document the prop and its default.
3. `AppShell.stories.tsx`: `RailDrawerTitleApart` (rail `aria-label="Main"`,
   `drawerTitle="Menu"`) asserts the rail landmark is "Main", the dialog is
   named "Menu", the drawer's nav is "Main"; the existing `PhoneDrawer` keeps
   asserting the default.

## Verification

Storybook tests for AppShell, typecheck, lint.

## Code review

react
