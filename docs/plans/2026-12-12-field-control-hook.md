---
status: done
branch: prog/follow-ups/f63-greenrack-field-names-a-custom-control
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/f63-greenrack-field-names-a-custom-control
plan-id: p-01M9KYZ0KKY67DSF18P7HQEGBA
---

# Field exposes its ids to a custom control

## Review panel

👉 **Decide:** none — approve if a hook, not a `Field.Control` part, is the right shape.
📍 greenrack · 1 phase · next: Phase 1. Panel: backend, typescript, react, ui-design, tui, unix (sonnet-5-5).
**Changed by review:** `aria-labelledby` gated on `labelText`; typed `FieldControlProps`; node unit test and per-state story assertions.
**Verdicts:** 6 approve after round 2 (5 approve-with-changes in round 1); 5 low carried into implementation; words 374 → 556 (×1.49, fixes of unverifiable statements and test coverage); remove 0, merge 0.
Carried: probe keeps the hook's return value and expects `{}`; keys-only check under a Provider; meta note states one-commit-later label and rich-label limits; 80-column check of `greenrack Field`.
codex: not installed.

## Picture

```
Field.Root (FieldContext: controlId, labelId, describedBy, invalid ...)
 ├─ Field.Label        id=labelId
 ├─ <host control {...useFieldControl()}>   id, aria-labelledby=labelId,
 │                                          aria-describedby, aria-invalid
 ├─ Field.Description  id=descriptionId
 └─ Field.Error        id=errorId
```

The picture shows the host's own control reading the Field's ids through the hook, beside the parts that carry them.

## Goal

A control the kit does not ship (a rich-text editor, a contenteditable) inside a `Field.Root` can take its accessible name, description, error and id from the Field. Today `FieldContext` is not exported (`Field.Label` already renders `id={labelId}`), so the host repeats the label in an `aria-label` and the description and error ids never reach the control.

Decision: a public hook `useFieldControl()`, exported from `@greenharness/greenrack-ui`, returning props to spread on the control: `id` (the Field's `controlId`), `aria-labelledby` (the label id, only when the context's `labelText` is defined: `Field.Label` registers a non-empty string, so a label with no text yields no attribute instead of a dangling IDREF; stricter than `useFieldGroupLabelling`, which emits the id unconditionally), `aria-describedby` (the existing `describedBy`: description and error ids, each only while mounted), `aria-invalid` (set only when the Field is invalid), `aria-required` (only when required) and `aria-disabled` (only when disabled). Outside a Field it returns an empty object. The return type is a named `FieldControlProps` with optional keys, exported as a type. Absent states are omitted keys, never `undefined` or `"false"`. A host's own `aria-label` or `aria-labelledby` is spread after the hook and wins. A hook, not a `Field.Control` part: a custom control is a component of the host's, and a hook composes with its own props. `group` + `aria-label` stays valid for a control that has no label element.

## Non-goals

A `Field.Control` render-prop part; changing `Input` or the group controls; the native build's custom controls (the hook reads the same context but only the web label ids are verified); ticket-vision's Description editor (it adopts the hook once a release is out: a follow-up for that repository).

## Code review

- greenrack: backend, lang:typescript, react (unix, tui left out: no CLI change; ui-design left out: no visual change)

## Verification

- A Storybook story with a `play`, run in a real browser by `pnpm vitest --project=storybook Field.stories`: an `html.div` with `role="textbox"` (react-strict-dom's `html.div` has no `contentEditable`) inside a Field spread with the hook has accessible name = the label text, accessible description = the description text, and found by `getByRole('textbox', {name})`, with `invalid` its description names the error and `aria-invalid="true"`. The play also asserts: no `aria-labelledby` without a label text, no `aria-describedby` without description or error, `aria-required` when required, `aria-disabled` when disabled, no such attribute otherwise, and every id in `aria-labelledby` and `aria-describedby` exists in the DOM.

- A unit test, renders a probe component calling the hook with `react-dom/server` (the unit project is node, no DOM) outside a Field, gets `{}`.
- The `Field.meta.ts` usage note has lines of 80 columns or fewer and a snippet with a placeholder control (not compiled); it says the host spreads the hook first, that the label's `for` does not focus a non-labelable control, and that `aria-disabled` does not stop a contenteditable from editing.

## Observed

- Story run: `pnpm vitest run --project=storybook Field.stories` passed 37 of 37 in Chromium, including `CustomControlNamedByField`, `CustomControlBare` and `CustomControlWithoutLabelNamesNothing`. Red proofs, each restored after: deleting the `aria-labelledby` assignment failed `CustomControlNamedByField` and `CustomControlBare` (a div is not labelable, so `for` names nothing); making the `labelText` gate always true failed only `CustomControlWithoutLabelNamesNothing`.
- Unit: `pnpm vitest run --project=unit packages/ui/test/field-control.test.ts` passed 3 of 3 (empty object outside a Field, id only, every state).
- The meta note's snippet uses a placeholder `MyEditor` and lines of 80 columns or fewer; it is documentation, not compiled.
- After the review-note fixes (7ffff1d9, rebased on main), `pnpm vitest run --project=storybook Field.stories` passed 37 of 37 in Chromium, including the new `toHaveAccessibleName('')` assertion; the registry was regenerated after the meta edit.

## Implementation review

- implementation-review: round 1 approve-with-changes (blocking `ctx` name, plan unticked, wording); fixed. Delta: approve-with-changes (`result` name); fixed.
- backend: delta approve. lang:typescript: round 1 low findings fixed; delta approve-with-changes, id comment added. react: delta approve.
- Rebased tree 6960126a: implementation-review approve; backend approve; lang:typescript approve; react approve-with-changes (lows).
- deliberate: lows kept — sentinel id in the probe, no one-state-at-a-time unit case (stories cover each state), no SSR note beyond the one-commit-later line.
- deliberate: `contentEditable` is not in the story control (react-strict-dom `html.div` has none); the note is documentation only.

## Browser check

none: no visual change; the new attributes are checked by the Storybook `play` functions in Chromium (`pnpm vitest --project=storybook Field.stories`), which read the accessible name and description in the browser.

## Phases

- [x] Phase 1 — `packages/ui/src/components/Field/FieldContext.ts` (hook), `packages/ui/src/index.ts` (export `useFieldControl` and type `FieldControlProps`), `Field.stories.tsx` (story), `packages/ui/test/field-control.test.ts` (unit, node: renders a probe that keeps the hook's return value), `Field.meta.ts` (usage note), `.changeset/field-control-hook.md`, `packages/cli/registry.json` (regenerated)

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,ui-design,tui,unix body-sha=492d27fa1de1 -->
