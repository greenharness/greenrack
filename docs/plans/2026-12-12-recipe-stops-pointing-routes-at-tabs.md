---
status: done
branch: prog/follow-ups/f85-greenrack-tabs-aria-controls-dangle
repos: [greenrack]
ticket: decisions:follow-ups/f85-greenrack-tabs-aria-controls-dangle
plan-id: p-01M9MCFR6KW3ZQ5WH3YH0Q9B88
---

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
   rail is still navigation (SideNav items); Tabs
   switch panels on one page.
2. Regenerate `packages/cli/registry.json` (`pnpm greenrack:registry`).
   The story needs no change: `NamedAndLinked` already checks both tabs after a
   switch, and the panel's accessible name.

## Phases

- [x] Phase 1 — reword one string in `docs/ai/recipes/page-with-sidenav.recipe.tsx`; regenerate `packages/cli/registry.json`.

## Verification

- On `origin/main` the recipe still has the old line; after the change `grep -rn "Tabs inside a PageShell" docs/ai packages/cli/registry.json` finds nothing.
- `node packages/cli/scripts/build-registry.mjs --check` exits 0 and `--check-docs` exits 0 (else `pnpm greenrack:docs`).
- `git diff origin/main --stat` shows only the recipe, `registry.json` and this plan.

Observed: `origin/main` has the old line; on the branch the grep finds nothing; `--check` printed `registry: up to date` (0); `--check-docs` exited 0; the diff stat shows the recipe and `registry.json` (plus the plan commits).

## Implementation review

- implementation-review (opus): approve-with-changes; both findings (unticked phase, unrecorded observations) fixed here; sibling `settings-page` recipe checked, no Tabs-for-routes line.

## Browser check

none: the change is one metadata string read by the CLI and docs; no rendered component or route changes.

## Code review

greenrack: none — a one-line recipe wording and its generated registry.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,tui,ui-design,unix body-sha=f709fda3bd5e -->
