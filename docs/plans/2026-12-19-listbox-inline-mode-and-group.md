---
status: active
branch: prog/follow-ups/f438-listbox-inline-mode-and-group-part
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f438-listbox-inline-mode-and-group-part
---

# Listbox inline mode and Group part

## Goal

`Listbox.Root` takes `inline`: it renders the list in the flow of its parent,
with no portal, no fixed placement and no popover layer, so it sits inside a
`Dialog` without floating over the footer. A new `Listbox.Group` (a `label`,
`role="group"` named by it) groups options under a visible heading. The
`command-palette` recipe replaces its hand-rolled listbox with both.

## Steps

1. `Listbox.tsx`: `inline?: boolean` on Root. Inline skips `anchor`,
   positioning, `usePopoverLayer` and the portal; it keeps `role="listbox"`,
   the keep-focus mousedown guard, scroll-into-view of the highlight and the
   `maxHeight` cap (scrolls inside its parent). Hooks stay unconditional.
   Add `Group` (`label`, children; heading id from `useId`, styled from tokens).
2. `Listbox.native.tsx`: accept `inline` (already in flow), add `Group`.
3. Styles from tokens only; `anchor` becomes optional when `inline`.
4. Stories: inline and grouped inside a `Dialog`, with axe run.
5. Recipe uses `Listbox.Root inline`, `Listbox.Group`, `Listbox.Option`,
   `Listbox.Empty`; its play test stays green. Update meta, registry.

## Verification

Typecheck, lint, the Listbox and Recipes stories under vitest browser, registry
and cli tests.

## Results

- `pnpm typecheck`, `typecheck:native`, eslint on Listbox and recipes: exit 0.
- Storybook project on `Listbox` and `docs/ai/recipes`: exit 0. Recipes
  `CommandPalette`: axe violations `[]`, listbox inside the dialog and its
  bottom at or above the footer top. `InlineGroupedInDialog`: same, plus the
  groups "Engineers" and "Admirals" each name their options.
