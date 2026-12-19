---
status: active
branch: prog/triage-inbox/t11-greenrack-command-palette
repos: [greenrack]
adrs: []
ticket: kb-vision:triage-inbox/t11-greenrack-command-palette
plan-id: p-01MA6KV768GMPS597A3M1RSJHJ
---

# greenrack command-palette recipe

## Review panel

👉 **Decide:** none — approve if a recipe composing Dialog, Input, Listbox, Kbd and LiveRegion, with no change to them, is what ⌘K needs.
📍 greenrack · 2 phases · 1 release · next: Phase 1. Panel: backend, lang:typescript, react, ui-design, tui, unix (sonnet).
**Changed by review:** a Listbox-in-Dialog spike gates the design; states, registry and CLI checks added.
**Verdicts:** round 2: 5 approve-with-changes, unix approve; medium and low items carried into implementation (listed in the full reviews); rejected (additive recipe, no consumed contract changes); words 345 → 588.
📄 Full reviews: below.

## Goal

greenrack offers a `command-palette` recipe: a `Dialog` holding an `Input` that
is a combobox through `Listbox.getAnchorProps()`, grouped results with `Kbd`
hints, a footer of keys and a mounted `LiveRegion` announcing "N results".
kb-vision's ⌘K (triage-inbox Phase 7) starts from it. Released as a minor.

## Non-goals

- No new component and no change to `Dialog`, `Listbox`, `Kbd` or `LiveRegion`.
- No kb-vision code (Phase 7) and no native variant.
- No data fetching: the recipe filters a fixed array.

## Code review

- greenrack: backend, lang:typescript, react, ui-design, unix (tui left out: no terminal UI; the CLI change is a generated registry entry plus one test)

## Behaviour

- `Cmd+K` and `Ctrl+K` open the palette and call `preventDefault` (Ctrl+K is the browser's search shortcut).
- The results are a `Listbox.Root` anchored to the input (`anchor` = the input's rect, `matchAnchorWidth`); a spike in Storybook decides whether it works inside the aria-modal `Dialog` (options reachable, a click selects with the dialog still open, Esc closes the dialog). If it does not, the recipe renders its own `role="listbox"` and uses `getAnchorProps` only for the input's ARIA, and the Decision log says so.
- Cmd+K while open closes the palette; the document keydown listener is added in an effect with cleanup and ignores `e.repeat`; arrows on an empty list do nothing.
- The input is `role="combobox"`; the highlighted option id is its `aria-activedescendant`. ArrowDown/ArrowUp move the highlight (wrapping), Enter selects, Esc closes and focus returns to what had it.
- Results are grouped (Docs, Articles, Alerts, Actions); options carry `Kbd` hints where an action has a key. The highlight resets to the first option when the results change, never points at a removed option, and scrolls into view.
- States: an empty query shows every group; no match shows a visible "No matches" row; loading and error do not apply (fixed array).
- A footer lists the keys (↑↓ move, ↵ open, esc close); each glyph key has a text name for screen readers. A visually hidden `LiveRegion`, mounted empty with the dialog and filled once results render, announces "N results" (or "No results"), not repeated when the count is unchanged.

## Phases

- [x] Phase 1 — recipe, story with play tests, registry (regenerated bare with `pnpm greenrack:registry`, never hand-edited) and docs (`pnpm greenrack:docs`): `docs/ai/recipes/command-palette.recipe.tsx`, `docs/ai/recipes/Recipes.stories.tsx`, `packages/cli/registry.json`, `CLAUDE.md`, `packages/cli/test/cli.test.ts`
- [ ] Phase 2 — after merge, tag the next minor with `tag-release` (the tag carries the version; the plan's Outcome is written before the tag, `docs/plans/2026-12-19-greenrack-command-palette-recipe.md`)

## Decision log

- 2026-12-19 — group headings are plain `Text` inside the listbox, because the recipe may use only design-system components; if axe reports aria-required-children, groups get a `role="group"` wrapper labelled by their heading, and a clean axe result gates Phase 1.

- 2026-12-19 — spike: `Listbox.Root` anchored to the input works inside the aria-modal `Dialog` (options reachable, a click selects, focus stays on the input, Esc closes once); no inline fallback was needed. `Input` forwards no combobox ARIA, so the recipe sets `Listbox.getAnchorProps()` on the input element in an effect, as the Listbox story does for an editor.
- 2026-12-19 — group headings are plain `Text` rows; axe (run on the open palette) reports no violation, so no `role="group"` wrapper was added. A light/dark screenshot check was not run: the recipe uses design-system components only.

## Verification

- Phase 1: Storybook play test opens with Meta+K and Ctrl+K (a cancelable KeyboardEvent on document ends `defaultPrevented`); plain k and Shift+Meta+K do not open it, arrows move `aria-activedescendant`, Enter selects, Esc closes and focus returns, the live region says "N results"; typing `zzz` reads "No results", unsets `aria-activedescendant` and Enter does nothing; a click on an option selects it; the story's axe check is clean. Queries use roles (combobox, option, status), never test ids.
- `greenrack command-palette --source-only` (a CLI test beside the `login-form` one): exit 0, starts with `import`, no `recipeMeta`, nothing on stderr.
- `node packages/cli/scripts/build-registry.mjs --check` and `--check-docs` exit 0; `pnpm typecheck` and `pnpm lint` exit 0.
- Phase 2: the tag's release run concludes success and the published version is a minor above the previous one.

## Full reviews (reference)

Carried into implementation (round 2, medium/low):

- react: the inline-listbox fallback contradicts the design-system-only rule — if the spike fails, stop and raise an upstream gap; spike also checks focus stays on the input and Esc fires once.
- typescript: record the spike outcome in the Decision log; assert no re-announce on an unchanged count.
- ui-design: light/dark check; max height, scroll and truncation (30-item and long-label stories); say the recipe is generic (artboard absent).
- tui: assert footer key names; confirm LiveRegion's role; one string for the empty state ("No results"); stdout without ANSI.
- backend: Phase 2 mentions an Outcome section to be written; unix is now in Code review (CLI test).
- unix: the test captures stdout and stderr separately.

## Observed (Phase 1)

- The `CommandPalette` story (play test, 10/10 recipe stories pass): Meta+K and Ctrl+K open it with `defaultPrevented`; plain k and Shift+Meta+K do not; arrows move `aria-activedescendant` with focus on the input; "7 results" then "2 results" in the status region; `zzz` gives "No results", no active option, Enter does nothing; Esc closes and focus returns to the opener; a click selects. axe on the open palette: no violations.
- `cli.test.ts` 60/60 including the command-palette `--source-only` check; `build-registry.mjs --check` and `--check-docs` exit 0 after `pnpm greenrack:registry` and `pnpm greenrack:docs`; `pnpm typecheck` and `pnpm lint` exit 0 (existing warnings only).

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,tui,ui-design,unix body-sha=14198943613b -->
