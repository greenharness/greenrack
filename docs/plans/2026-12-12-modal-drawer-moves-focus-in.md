---
status: active
branch: prog/follow-ups/f162-greenrack-modal-drawer-focus-in
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/f162-greenrack-modal-drawer-focus-in
---

# A modal Drawer moves focus into its panel

## Goal

A modal web `Drawer` (`aria-modal`, backdrop) never moves focus in on open: only the non-modal branch does (`Drawer.tsx`, the effect "Non-modal: focus moves into the panel"). A screen-reader user lands outside the dialog. Give the modal drawer Dialog's behaviour: on open, focus the first focusable element in the panel other than a snap drawer's grabber, else the panel itself (also when the match refuses focus); on close, return focus to what held it before, when it is still connected. Non-modal behaviour is unchanged (panel focused, hand-back only while focus is still in the pane).

## Picture

none: one effect in one component.

## Code review

- greenrack: lang:typescript, react (no visual change, no server or CLI code)

## Verification

- New stories in `DrawerFocus.stories.tsx`: a modal drawer opened from a button has focus on its first focusable (`Inside`); with no focusable child, on the dialog panel; after Escape the opener has focus; a snap drawer skips its grabber; the modal exit-complete story also asserts focus is on the opener at the notice. Red first on the unfixed code.
- Existing Drawer stories (including `DrawerExitComplete` ordering: focus back before the exit notice) pass unchanged; `pnpm typecheck`, `pnpm lint`.
- A changeset (minor/patch) so a greenrack release carries it.
