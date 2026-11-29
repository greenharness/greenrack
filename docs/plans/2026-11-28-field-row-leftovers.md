---
status: done
branch: fix/f122-field-row-leftovers
repos: [greenrack]
adrs: []
plan-id: p-01M8H8HPQXK34KX7W71N8A3BC8
---

# f122: Field.Row leftovers from the f121 reviews

## Review panel

📍 greenrack · 1 phase, 11 tests or stories · next: implement Phase 1 · Panel: backend, architect, game-ux, po, react, tui, ui-design, unix, ux-research, language rust and typescript (all opus; codex not run). Round 1: 11 seats (9 approve-with-changes, 2 approve). Round 2 delta: 5 seats, all approve-with-changes. Verdicts: 0 remove, 0 merge; findings accepted by hand (f132).

<!-- panel-note: full reviews in the ticket's Resolution, not duplicated here -->

## Context

f121 (greenrack `Field.Row` and the row-level error line) closed with a carried list in
`docs/plans/2026-11-24-field-errors-everywhere.md`, section Verification. This plan does each
code item of f122 or rules it out with a reason. The two checks that need people (screen
readers, the five-person hallway test) are person steps, not done by the agent.

Files: `packages/ui/src/components/Field/{Field.tsx,FieldRow.tsx,FieldRowTypes.ts,FieldRow.native.tsx,Field.stories.tsx}`,
`packages/ui/src/components/Form/Form.tsx` (`FieldRow.native.tsx` and `textOf.ts` are read, not changed).

## Dispositions

| Item                                                      | Disposition                                     | Reason / test                                                                                                                                                                                                                                           |
| --------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VoiceOver and NVDA: a second error announces only itself  | person step                                     | needs real screen readers; agent covers the DOM half (`RowSecondErrorJoinsLine`, `aria-atomic=false`)                                                                                                                                                   |
| Five-person hallway test, row line vs `hanging` at 390 px | person step                                     | needs people; also decides B10                                                                                                                                                                                                                          |
| Sibling re-render count                                   | test (guards f121's `useMemo` in `Row`; no fix) | `RowSiblingRendersOnce` play test: a `memo` probe sibling in a row with no Form parent keeps its render count while a Field error comes and goes; shown red by dropping the `useMemo` locally                                                           |
| React Native render test of `Field.Row`                   | test                                            | `test/field-row-native.test.ts`, `Cluster` mocked, the components called as plain functions: the native row renders no line and `RowError` renders nothing                                                                                              |
| 200 % text pass                                           | test                                            | `RowAt200Percent` story: root font 200 % for the story's lifetime (a decorator, restored on unmount), both errors in `rowStyles.fluidPhone` (100 %, at most `panelSm`), play test: no horizontal overflow, line under the row and clear of what follows |
| Dev warning for a Field in a row with no name             | fix + test                                      | `warnIfUnnamedRowField` in `Field/rowLabel.ts`, called from both row consumers in `Field.tsx`; a unit test, and a play test that spies on `console.warn`                                                                                                |
| `sentence()` doubles a stop after an opaque message       | fix + test                                      | `RowError` decides the stop from the rendered slot text when `textOf` is empty; `RowOpaqueMessage` play test: `Date: Bad value.` not `..`, and an opaque message with no stop still reads as a sentence before the next one                             |
| `fallbackLabel` not cleared in the effect cleanup         | ruled out                                       | `RowError` renders only with a slot, and the same effect sets the label with the slot, so a stale value is never shown; clearing it costs one re-render per cleared error                                                                               |
| `FieldRowTypes.ts` comment names only `aria-label`        | comment                                         | now names `aria-label` or the text of `aria-labelledby`                                                                                                                                                                                                 |
| `submittedRef` comment, valid submit with no errors       | comment                                         | states what the ref guards: focus the first invalid control after a failed submit only                                                                                                                                                                  |
| English-only `": "` and full stop (`formatMessage`)       | ruled out                                       | greenrack-ui has no i18n layer for Field copy (grep: no `formatMessage` or locale key in `Field/`); revisit with the first locale                                                                                                                       |
| Native `Field.Row` control shift when an error shows      | test added to existing story                    | `RowNativeMessage` play now asserts the input's top is unchanged when the native error shows                                                                                                                                                            |
| B10: open Combobox listbox covers its error line          | ruled out as deliberate (f121, B10)             | the message stays in `aria-describedby`; the open listbox covers it as a native popup does. Unbacked by research (WCAG 1.4.13 only exempts errors from dismissal): the hallway test's Combobox task settles it (person step)                            |

## Design

- Opaque stop: `textOf` returns `''` for a component with no text children, so `sentence()` cannot know
  if it ends in a stop. `RowError` keeps `sentence()` for a plain string or number. Any other message takes
  the DOM read: the message sits in its own element, and a layout effect reads that element's `textContent`
  (never the slot's, which holds the label and the added stop) and keeps `needsStop` in state, starting false.
  The stop renders outside the wrapper, so the read never sees it and the decision cannot flip. A message
  that ends in a stop is never mutated in the live line; one without gets a single append before paint.
- `Field/rowLabel.ts` (no React import: the `unit` project runs in Node): moves `rowLabelOf` and
  `necessitySuffix` out of `Field.tsx`, and adds `warnIfUnnamedRowField`. Both roots call it from a
  `useEffect` keyed on the slot and label, with showing = `slot !== null` (label and `fallbackLabel`
  settle with the slot; never from render, where a named Field would warn and use up the one-shot).
  It calls `devWarnOnce('Field.Row', 'unnamed-field', …)` outside production; the message names
  the Field's control id and the fixes (a `Field.Label`, `errorLabel`, or the control's `aria-label`).
  Unit cases re-import the module (`vi.resetModules()`), since `devWarnOnce` is one-shot.
- Stories: `RowAt200Percent`, `RowSiblingRendersOnce`, `RowOpaqueMessage` (new, visible in the
  preview); `RowNativeMessage` gains one assertion.

## Preview

evidence: the three new stories (`RowAt200Percent`, `RowSiblingRendersOnce`, `RowOpaqueMessage`) render
the row at 320, 390 and 1280 px; no existing screen changes. The only visible text change is that an opaque
message whose component ends in a full stop no longer gets a second one. Existing screens are compared to the
base build for that.

## Phases

### Phase 1: the row fixes and tests (`packages/ui/src/components/Field/Field.tsx`, `FieldRow.tsx`, `FieldRowTypes.ts`, `rowLabel.ts`, `Field.stories.tsx`, `Form.tsx`, `test/field-row-native.test.ts`)

Everything above, in one PR, with the plan commit first and the closing commit last.

Touches: `packages/ui/src/components/Field/Field.tsx`, `packages/ui/src/components/Field/FieldRow.tsx`, `packages/ui/src/components/Field/FieldRowTypes.ts`, `packages/ui/src/components/Field/rowLabel.ts`, `packages/ui/src/components/Field/Field.stories.tsx`, `packages/ui/src/components/Form/Form.tsx`, `packages/ui/test/field-row-native.test.ts`, `packages/ui/test/field-row-label.test.ts`.

## Verification

Observed on the final code tree (`95b5a8b7`; `docs/plans` left out of the tree hash).

| Check                     | Input                                                                                                       | Observed                                                                                                                                                                                                                                                                          |
| ------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit: `rowLabel` warning  | `pnpm exec vitest --project=unit` (`field-row-label.test.ts`)                                               | 4 cases pass: name-stripping, named Field silent, one warn naming the fixes for an unnamed one, silent in production                                                                                                                                                              |
| Unit: native row          | `field-row-native.test.ts`                                                                                  | 3 cases pass: Cluster with no line, `useRowSlot` inRow false, `RowError` null                                                                                                                                                                                                     |
| Storybook play tests      | `vitest --project=storybook` on `Field.stories.tsx`                                                         | 34/34 pass, including `RowSiblingRendersOnce`, `RowUnnamedFieldWarns`, `RowOpaqueMessage`, `RowAt200Percent`, `RowFieldNamedByAriaLabel`                                                                                                                                          |
| Each fix can fail         | reverted, one at a time: the `setNeedsStop(false)` opaque stop and `useMemo` of `Row`, and the warning call | `RowOpaqueMessage` went red for the opaque stop; `RowSiblingRendersOnce` went red for the reverted `useMemo`; the unit warning case went red for the reverted warning. The `RowNativeMessage` input-shift assertion was not reverted (not shown red).                             |
| Types and lint            | `pnpm typecheck`, `pnpm exec eslint packages/ui/src/components/Field`                                       | clean (0 errors, 0 warnings)                                                                                                                                                                                                                                                      |
| Registry                  | `pnpm greenrack:registry`                                                                                   | clean (98 components, 9 recipes)                                                                                                                                                                                                                                                  |
| Browser at 320, 390, 1280 | browser-check on the three new stories and `RowNativeMessage` (Playwright, isolated)                        | 200 %: no horizontal overflow at any width (scrollWidth = clientWidth), frame 256 / 326 / 360 px; opaque message reads `Date: Bad value. Time: Needs a time.` with no `..`; sibling story empties on second toggle; console clean. Screenshots under `attestations/c715298f1c55/` |

Browser check of the static (production) Storybook on 2026-11-29: every row story at 390 and 1280 px (320 for
`RowAt200Percent`) has no horizontal overflow and no doubled stop; `RowUnnamedFieldWarns` warns once.
`RowSiblingRendersOnce` failed its own play there: a production build never calls a `Profiler`'s `onRender`,
so its count guard read 0. The play now checks the count only outside `import.meta.env.PROD` (the toggle checks run in every build); under vitest (development)
a broken guard still goes red (checked by setting it to `> 9999`).

Re-run on 2026-11-29 (tree `d3c00b22`) after rebasing onto `origin/main` (20 newer commits) and the post-rebase review fixes:
unit `field-row-*` 8 cases pass (the new `rowLabelOf` suffix case included), Storybook `Field.stories.tsx`
34/34, `pnpm typecheck`, eslint on `Field/` and registry clean. The new `rowLabelOf` case fails on the old
slice (it returns `De` for `Departure day`).

Earlier browser run (before the fluid frame) found a 2 px overflow at 390 px in `RowAt200Percent`
(392 vs 390, a fixed 360 px frame plus the 32 px gutter); that was the reason for `rowStyles.fluidPhone`.

## Implementation review

- implementation-review, round 1 (tree `c13e4978`): approve-with-changes. Blocking: placeholder name, `inRow` flag, module spy; fixed.
- implementation-review, Delta (tree `c715298f`): approve-with-changes. Blocking: module-level sibling counter; fixed as a per-story `fn()` arg.
- implementation-review, Delta 2 (tree `95b5a8b7`): approve-with-changes; no blocker; the Verification and this section are the remaining items.
- code-review-react: round 1 approve-with-changes (lows); Delta approve.
- code-review-language (lang:typescript): round 1 approve-with-changes (lows); Delta approve.
- Post-rebase round (tree `776b5fbf`): implementation-review, code-review-react and code-review-language all approve-with-changes, no blocker. Applied: `rowLabelOf` strips the suffix only when the label ends in it (with a test), the `RowSlot` import merged, two Verification wording fixes, this re-run. Ruled out: an empty message in `RowError` (`Error` passes only content `rendersSomething` accepts). Carried, low: the `RowError` and `useRowSlot` comments on stale decisions, the one-shot warning naming only the first unnamed control, the `as unknown as` slot casts.
- Carried, deliberate: `RowUnnamedFieldWarns` depends on `devWarnOnce`'s one-shot (story order); documented in the story. `necessitySuffix(…, required?: boolean)` moved unchanged (pre-existing).

## After release

In the consuming app's rows at 390 and 1280 px: a doubled stop, or a line whose messages differ from its invalid Fields, reverts the release.

## Carried into implementation

- Round 2 medium and low findings (not applied, per the one-delta rule): the added stop is one live-region change a screen reader may announce alone, so it is in the screen-reader step; `vi.stubEnv('NODE_ENV','production')` before the re-import for the production case; the warning-timing case moves to the play test, with every other row story named; the check runs after every render (no deps) and `setState` bails out on an equal value; the release check names the consuming app and a date.

## Non-goals

- Changing the row design, the line placement, or the `hanging` placement.
- An i18n layer for Field copy.
- The Combobox listbox overlap (B10): deliberate in f121.

## Code review

- greenrack: react, lang:typescript

## Your steps

- VoiceOver and NVDA: a second error in a row announces only itself, with the row's line in `Field.Row`. Turn each on and press Tab through the two invalid Fields of `field--row-errors-one-line`. Why: DOM checks cannot hear announcements.
- Five-person hallway test: time to fix, and wrong-field clicks, of the row line against `hanging` at 390 px, with five people, plus one task fixing the invalid Combobox (`combobox--invalid-inside-field`) with its listbox open. Pass mark: the row line has no more wrong-field clicks than `hanging` and a median time to fix within 20 % of it; the Combobox task fails if two or more people reopen the listbox to find the message. Why: it decides whether B10 and the `hanging` placement stay as they are.

## Decision log

- 2026-11-28: closing commit. Verification observations and the Implementation review section are added after the review (F4b step 5); the reviewed design is unchanged, and the body-sha in the panel comment is the reviewed body.
- 2026-11-28: f122 ticket agent. Review findings are applied by hand (f132: `plan-review record` and `plan-apply` do not find a ticket agent's reviewer transcripts). Round 1: 11 seats, 9 approve-with-changes, 2 approve; all findings accepted, the `fallbackLabel` fix turned into a ruled-out item (backend).

<!-- panel: repos=greenrack adds=ui reviewers=architect,backend,game-ux,language:rust,language:typescript,po,react,tui,ui-design,unix,ux-research body-sha=c92e8cc208b7 -->
