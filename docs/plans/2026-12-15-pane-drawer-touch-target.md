---
status: active
branch: prog/follow-ups/f394-pane-close-and-expand-touch-target
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f394-pane-close-and-expand-touch-target
---

# Drawer Close, Pane Close and Pane Expand take 44px on a coarse pointer

## Goal

The three controls share `partStyles.closeButton` (32px). Add `minWidth`/`minHeight` of `sizes.touchTarget` under `(pointer: coarse)`, as Menu's trigger does; desktop unchanged.

## Phase 1

- `Drawer/parts.css.ts`: the coarse min size on `closeButton`.
- Story `HeaderButtonsTouchTarget` (Pane Basics): 32px with a mouse, >= 44px under emulated touch.
- Edge resize grips: ruled out. They are drag handles that also answer to the keyboard (arrow keys on the separator) and Expand; a 44px grip would widen the dragged edge over content. Recorded in the ticket.
- Verify: typecheck, lint, the story (done: tsc clean; `vitest --project=storybook --run PaneBasics` 20 passed, 32px with a mouse and >= 44px on touch; lint in the commit gate).

## Code review

none: one style rule and a story.

## Browser check

none: a min-size style rule; the story measures both buttons in a real browser with touch emulation (vitest storybook project).
