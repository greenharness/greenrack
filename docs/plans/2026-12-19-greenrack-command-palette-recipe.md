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
- States: an empty query shows every group; no match shows a visible "No results" row; loading and error do not apply (fixed array).
- A footer lists the keys (↑↓ move, ↵ open, esc close); each glyph key has a text name for screen readers. A visually hidden `LiveRegion`, mounted empty with the dialog and filled once results render, announces "N results" (or "No results"), not repeated when the count is unchanged.

## Phases

- [x] Phase 1 — recipe, story with play tests, registry (regenerated bare with `pnpm greenrack:registry`, never hand-edited) and docs (`pnpm greenrack:docs`): `docs/ai/recipes/command-palette.recipe.tsx`, `docs/ai/recipes/Recipes.stories.tsx`, `packages/cli/registry.json`, `CLAUDE.md`, `packages/cli/test/cli.test.ts`
- [ ] Phase 2 — after merge, tag the next minor with `tag-release` (the tag carries the version; the plan's Outcome is written before the tag, `docs/plans/2026-12-19-greenrack-command-palette-recipe.md`)

## Decision log

- 2026-12-19 — group headings are plain `Text` inside the listbox, because the recipe may use only design-system components; if axe reports aria-required-children, groups get a `role="group"` wrapper labelled by their heading, and a clean axe result gates Phase 1.

- 2026-12-19 — spike, outcome: `Listbox.Root` anchored to the input works for clicks, focus and Esc inside the aria-modal `Dialog`, but a browser check showed its portalled popup floats over the footer and runs 208 px past the dialog, and sits outside the modal's subtree. The recipe therefore renders its own inline listbox (`html.div` with `role` listbox, group and option, styled by `css.create` from tokens, as `login-form` does for its wrapper) inside the dialog body, and takes only the input's ARIA from `Listbox.getAnchorProps()`. A `Listbox` inline mode, a group part and a combobox-ARIA pass-through on `Input` are upstream gaps, filed as follow-ups.
- 2026-12-19 — `Input` forwards no combobox ARIA, so the recipe sets `Listbox.getAnchorProps()` on the input element in an effect, as the Listbox story does for an editor.
- 2026-12-19 — groups are `role="group"` labelled by their heading; axe on the open palette reports no violation. A light/dark screenshot check was not run: the recipe uses tokens and design-system components only.
- 2026-12-19 — the empty state reads "No results" in the row and in the live region (one string), not "No matches".
- 2026-12-19 — `axe-core` is added as a root devDependency (already in the lockfile through Storybook's a11y addon) because the story runs axe on the open palette, which the story-level axe pass (after the play, dialog closed) cannot reach.

- 2026-12-19 — deliberate: no story step asserts that an unchanged count is not re-announced; the announcement effect depends on `[open, count]`, so an equal count cannot re-run it.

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
- After the last code commit the recipe stories ran 10/10, including the scroll-into-view assertion (the last option sits inside the list after the ArrowUp wrap).
- Browser check (Playwright, 1280 and 390 px, screenshots under `~/.claude/greenbelay/attestations/e1b6019b4a80/`) found the first design's popup overlapping the footer; the inline listbox replaced it and the story now asserts the list sits inside the dialog and above the footer.
- `cli.test.ts` 60/60 including the command-palette `--source-only` check; `build-registry.mjs --check` and `--check-docs` exit 0 after `pnpm greenrack:registry` and `pnpm greenrack:docs`; `pnpm typecheck` and `pnpm lint` exit 0 (existing warnings only).

## Implementation review

- implementation-review (opus): round 1 rework (shortcut, toggle, live region, glyph names, axe-core, CLI test), all fixed; delta approve-with-changes (scroll into view) fixed; confirming delta approve-with-changes, one doc finding fixed here.
- Code review round 1 (backend, typescript, react, unix): approve-with-changes; fixed (derived highlight, close reset, group union, IME guard); delta approve, approve, approve-with-changes (react: effect-based reset, kept; pointer, comment fixed).
- interface-review (ui-design, opus): round 1 rework (portalled list over the footer, outside the modal), fixed by the inline listbox; delta approve-with-changes (outline offset, press focus, wording) fixed; no-grouping and Input ARIA upstream gaps carried.
- Final tree (after the rebase onto main): implementation-review approve; backend, react, ui-design approve-with-changes, typescript and unix approve. Carried, `deliberate: low, after the Delta`: the mousedown listener shares the `[open]` dependency of the combobox ARIA effect, which the story shows attaching, so it attaches too; no story step asserts input focus during a press; the "No results" row is not axe-audited; the reset-on-close effect stays (works, play-tested); `aria-keyshortcuts` on the trigger left to consumers.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,tui,ui-design,unix body-sha=41296fe5621f -->
