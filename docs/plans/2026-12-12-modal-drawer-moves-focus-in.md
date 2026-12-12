---
status: active
branch: prog/follow-ups/f162-greenrack-modal-drawer-focus-in
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/f162-greenrack-modal-drawer-focus-in
---

# A modal Drawer moves focus into its panel

## Goal

A modal web `Drawer` (`aria-modal`, backdrop) never moves focus in on open: only the non-modal branch does (`Drawer.tsx`, the effect "Non-modal: focus moves into the panel"). A screen-reader user lands outside the dialog. Give the modal drawer Dialog's behaviour: on open, focus the first focusable element in the panel other than a snap drawer's grabber, else the panel itself (also when the match refuses focus); on close, return focus to what held it before, when it is still connected. Exception: a control inside the panel that already took focus (a host that picks its own first control, as AppShell's navigation drawer does) keeps it, and the drawer then skips its own hand-back: the host owns it. Non-modal behaviour is unchanged (panel focused, hand-back only while focus is still in the pane).

## Picture

none: one effect in one component.

## Code review

- greenrack: lang:typescript, react (no visual change, no server or CLI code)

## Verification

- New stories in `DrawerFocus.stories.tsx`: a modal drawer opened from a button has focus on its first focusable (`Inside`); with no focusable child, on the dialog panel; after Escape the opener has focus; a snap drawer skips its grabber; the modal exit-complete story also asserts focus is on the opener at the notice. Red first on the unfixed code.
- Existing Drawer stories (including `DrawerExitComplete` ordering: focus back before the exit notice) pass unchanged; `pnpm typecheck`, `pnpm lint`.
- A changeset (minor/patch) so a greenrack release carries it.

## Observed

- Red on the unfixed code: both first stories failed (`activeElement` was the opener, not the panel content).
- On tree 8cea71f9 (HEAD 97eb6b7f): Drawer and Dialog storybook tests, `pnpm typecheck`, `pnpm lint` each exit 0. `ModalSnapFocusSkipsGrabber` fails with the grabber filter removed (1 of 3 failed), passes with it.
- Reviews: implementation-review approve-with-changes (all addressed); react and lang:typescript findings addressed (stale comment, grabber, hidden-match fallback, FOCUSABLE sync comment). Not done, named: no focus trap or `inert` behind a modal drawer (pre-existing, outside this ticket).
- The first land (tree 8cea71f9) failed one existing story, `AppShell > Phone Drawer`: AppShell's navigation drawer already focuses its own first nav control and restores the Menu button itself, and the new Drawer effect overrode it with the Close button. Fix: a modal drawer whose focus is already on one of the panel's own controls keeps it and skips the hand-back (the host does both). AppShell and Drawer storybook tests pass again.
- Tree 5cfa8ca6 (HEAD 1261fcf4): AppShell and Drawer storybook tests, typecheck and lint pass; `ModalKeepsFocusAHostPlaced` fails with the guard replaced by `if (false) return` (1 of 4 failed) and passes with it, pinning the exception beside AppShell's Phone Drawer.
