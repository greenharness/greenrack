---
status: done
branch: prog/follow-ups/f569-greenrack-native-exports-field-control-hook
repos: [greenrack]
ticket: decisions:follow-ups/f569-greenrack-native-exports-field-control-hook
plan-id: p-01MB8QMYFJF9TQ0R6CRMFS26AJ
---

# The native entry exports useFieldControl

## Review panel

📍 greenrack · 1 phase · next: implement Phase 1. Panel: architect (sonnet-5-6), backend, lang:typescript, po (sonnet-5-6), react, tui, ui-design, unix.
**Verdicts:** 5 approve-with-changes, 3 approve; 4 carried, plus codex 1 carried; words 407 → 486 (×1.19). Codex (gpt, high): approve-with-changes.
👉 **Decide:** none — approve if a barrel-wiring test with stubs is enough proof for one re-export.
**Changed by review:** `adds=contract`; uncheckable type case dropped, example typecheck is the type proof; one generic native resolver replaces the safe-area plugin.

## Picture

```
@greenharness/greenrack-ui
  ├─ index.ts         Field, useFieldControl, FieldControlProps
  └─ index.native.ts  Field
                        └─(this plan)─> + useFieldControl, FieldControlProps
```

The native entry gains the two names the web entry already exports.

## Goal

Ticket f569 (decisions, follow-ups): a native consumer imports
`useFieldControl` and `FieldControlProps` from `@greenharness/greenrack-ui`,
the same names the web entry exports, not from an internal module path.

## Behaviour

- `packages/ui/src/index.native.ts` exports `useFieldControl` and
  `type FieldControlProps` from `./components/Field/FieldContext`, beside
  `Field`.
- No change to the hook, to `Field`, or to the web entry.

## Non-goals

- No release cut: the export ships with greenrack-ui's next release (the
  repository keeps no changelog).
- No other web-only export is added to the native entry.
- No edit of the decisions map; the ticket's Resolution lands in decisions.

## Code review

- greenrack: backend, lang:typescript, react (unix/tui/ui-design left out: no CLI or product screen change)

## Phases

- [x] Phase 1 — red test, export, example:
      `packages/ui/test/field-control-native-entry.test.ts`, `vitest.config.ts`,
      `packages/ui/src/index.native.ts`, `examples/native/src/FormDemo.tsx`

1. Test `packages/ui/test/field-control-native-entry.test.ts` (unit project):
   it stubs every module the native barrel re-exports from, except
   `FieldContext`, with `vi.doMock`, imports `../src/index.native` and
   asserts `useFieldControl` is a function and is the one `FieldContext`
   exports. It has no type assertion (delete the draft's `expectTypeOf`
   case: it cannot fail). The whole barrel cannot load under node (react-native, compiled
   StyleX), so the stubs make the test about the barrel's own wiring.
   Red proof: it fails with `undefined` before the export line exists.
2. `vitest.config.ts` unit project: a `resolve-native-only-module` plugin
   resolves a relative import from `packages/ui/src/` that finds no file to
   its `.native.ts(x)` twin, as Metro does (`shared/portal/PortalHost`
   exists only as `PortalHost.native.tsx`). Only an import that would
   otherwise fail is redirected. It replaces the
   `resolve-safe-area-native` plugin, whose one case it covers.
3. Add the export line to `index.native.ts`.
4. `scripts/test/native-example-exports.test.ts` requires every native value
   export to be rendered or called by an example screen, and
   `typecheck:native:example` typechecks the example: `FormDemo.tsx` gains a
   second Field whose custom control, a child component of `Field.Root`,
   calls `useFieldControl()` into a `FieldControlProps`, spreads it on its
   `Text` and shows the control id in that `Text`. This is where the type
   export is compiled (package tests are not typechecked). The second Field
   has a `Field.Label` and sits outside `&lt;Form&gt;`, after the "Submitted:"
   line, in the existing `Stack`, with no added styles.

## Verification

- The new test red before step 3, green after.
- With `FormDemo.tsx` edited and the export line absent,
  `typecheck:native:example` fails on `useFieldControl` and
  `FieldControlProps`; with the line, it passes.
- `pnpm exec vitest run --project=unit` (the whole unit project, the
  example-exports test included).
- `pnpm run typecheck:native` and `pnpm run typecheck:native:example`
  (after `pnpm run native:install` when the example has no node_modules).
- `pnpm run lint`.
- `pnpm prettier --check packages/` (CI's format job; lint does not run it).

## Results (2027-01-01)

- New test, export line absent: fails, `expected 'undefined' to be 'function'`;
  with it: passes.
- `typecheck:native:example`, export line absent: TS2305 on
  `useFieldControl` and `FieldControlProps`, exit 2; with it: exit 0.
- `typecheck:native`: exit 0.
- Unit project: 1171 of 1172 passed; the failure was
  `popover.test.ts` "registry and CLAUDE.md are current"
  (`useFieldControl.native: false != true`). `pnpm greenrack:registry`
  regenerated `packages/cli/registry.json`; the test then passes.
- `pnpm run lint`: 0 errors (10 warnings, none in changed files);
  `pnpm prettier --check packages/`: exit 0.
- Implementation review and backend, lang:typescript, react profiles:
  approve-with-changes. Fixed: `fileURLToPath` in the test; the example
  Field has no `name` (it is outside the Form); the example comment says a
  native control sets its own `aria-label`, since `aria-labelledby` does not
  name it on iOS.

## Browser check

none: no rendered web surface changes; the native example is checked by
its typecheck and the example-exports test.

## Full reviews (reference)

Round 1 (sonnet): unix approve (13k, 7 s); tui approve-with-changes (23k, 21 s; #1 low type case); lang:typescript approve-with-changes (31k, 48 s; #1 medium type case, #2 medium redundant plugin, #3 low prettier); ui-design approve-with-changes (22k, 29 s; #1 medium spread in a child, #2 low placement); backend approve-with-changes (32k, 56 s; #1 blocking adds=contract, #2 medium child, #3 low type case, #4 low plugin); react approve-with-changes (34k, 47 s; #1 medium type case, #2 low plugin, #3 low child).

Round 2 (sonnet): backend, tui, lang:typescript, ui-design approve-with-changes (each one low: HTML entity in step 4); unix approve; react approve-with-changes (3 low: module-level, Text drops aria state, entity); architect approve (31k, 34 s); po approve (22k, 23 s; #1 low: Resolution says unreleased). All carried into implementation.

Codex (high): approve-with-changes; #1 medium: code-review exclusions against the seat rule, carried into implementation.

<!-- panel: repos=greenrack adds=contract reviewers=architect,backend,lang:typescript,po,react,tui,ui-design,unix body-sha=a85e97051579 -->
