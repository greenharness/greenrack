---
status: active
branch: prog/follow-ups/f85-greenrack-tabs-aria-controls-dangle
repos: [greenrack]
ticket: decisions:follow-ups/f85-greenrack-tabs-aria-controls-dangle
---

# Recipe stops pointing route navigation at Tabs

## Why

Ticket f85 asked for two things. The first is already on main (#217, `d9f7c72a`):
`Tabs.Tab` and `Tabs.Panel` derive ids from the Root's `baseId` and the value,
the active tab's `aria-controls` is the panel's `id`, the panel carries
`aria-labelledby` its tab, and inactive tabs carry no `aria-controls` while
their panel is unmounted (an APG-allowed shape). The `NamedAndLinked` story in
`Tabs.stories.tsx` asserts it. The second is open: `page-with-sidenav`'s
`whenNotToUse` still says "Three or four destinations — Tabs inside a
PageShell read better than a rail", which points route navigation at Tabs,
and Tabs has no link or nav mode.

## Change

1. Reword that line in `docs/ai/recipes/page-with-sidenav.recipe.tsx` so it no
   longer sends route navigation to Tabs: with three or four destinations a
   rail is still navigation (SideNav items with `aria-current="page"`); Tabs
   switch panels on one page.
2. Regenerate `packages/cli/registry.json` (`pnpm greenrack:registry`).
   The story needs no change: `NamedAndLinked` already checks both tabs after a
   switch, and the panel's accessible name.

## Verification

- `node packages/cli/scripts/build-registry.mjs --check` exits 0.

## Code review

none — a one-line recipe wording, its generated registry and a story assertion.
