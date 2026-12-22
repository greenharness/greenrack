---
status: in-progress
branch: prog/follow-ups/f361-greenrack-field-control-native-ids
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/f361-greenrack-field-control-native-ids
plan-id: p-01MAFNMM9H8SRT83YP8VAHHEZW
---

# useFieldControl's ids checked in the native build

## Review panel

👉 **Decide:** none — approve if a test-only devDependency (`react-test-renderer`) is acceptable for real-React native tests.
📍 greenrack · 1 phase · next: Phase 1. Panel: backend, lang:typescript, tui, unix (sonnet), codex.
**Changed by review:** real React via react-test-renderer; FieldRow.native identity proof; aria-disabled and omitted keys asserted.
**Verdicts:** round 2: 1 approve, 3 approve-with-changes; codex approve-with-changes; 9 carried; words 581 → 692 (×1.19); remove 0, merge 0.
📄 Full reviews: [2026-12-22-field-control-native-ids.reviews.md](2026-12-22-field-control-native-ids.reviews.md)

## Picture

```
native module graph (unit project, node)
  Field.Root (Field.tsx, shared)  -- FieldRow -> FieldRow.native
    Field.Label        useLayoutEffect -> registerLabel(text)
    Field.Description  useLayoutEffect -> registerDescription()
    Field.Error        useLayoutEffect -> registerError()
    Probe (custom control)  useFieldControl() -> id, aria-* props
  commit 1: no label text yet -> no aria-labelledby
  after effects re-render     -> aria-labelledby = labelId
```

The shared Field renders with the native row module; the probe reads the
hook before and after the label registers its text.

## Goal

Answer f361 (decisions follow-ups): in the native build, a custom control
inside a Field gets from `useFieldControl()` the same `id`,
`aria-labelledby` (absent before the label has text, present after),
`aria-describedby`, `aria-invalid`, `aria-required` and `aria-disabled` as on the web. The
answer is a native unit test that renders the real `Field.Root`,
`Field.Label`, `Field.Description` and `Field.Error` with a custom control,
under the native module graph, and passes in `pnpm test:unit`.

## Non-goals

No change to `Field.tsx`, `FieldContext.ts` or any shipped source. A finding
that the native side differs is not patched here: it is reported, and becomes
its own greenrack ticket. No simulator run: the ids are context values, not a
host view's accessibility tree, and the native Field has no
`aria-labelledby` consumer on iOS (native controls name themselves by
`labelText`).

## Code review

- greenrack: lang:typescript (backend, platform, tui, unix left out: test-only, no runtime or command-line change)

## Behaviour

- New file `packages/ui/test/field-control-native.test.ts`, in the `unit`
  project (node). React is real, rendered with
  `react-test-renderer` inside `act` (a devDependency at the repository's React
  version), so effects run and state updates re-render; the probe records every
  render, and the first record is the first commit. `react-strict-dom`'s `html` is a proxy of string host types,
  the Field styles are empty, `Cluster` is a string, and
  `src/components/Field/FieldRow` resolves to `FieldRow.native` (what Metro
  picks on iOS and Android). The test asserts `Field.Row` is the `Row`
  exported by `FieldRow.native`, so a redirect that misses cannot pass.
- The test asserts, through a probe component calling `useFieldControl()`:
  - before effects run (first commit): `id` is the Field's control id and
    there is no `aria-labelledby`;
  - after the label's effect and the re-render: `aria-labelledby` equals the
    Label element's `id`, and `id` equals the control id that the Label's
    `for` names;
  - with a mounted `Field.Description` and an invalid Field with a mounted
    `Field.Error`: `aria-describedby` is the description and error element
    ids, in that order; `aria-invalid` and `aria-required` are `true`;
  - a disabled Field gives `aria-disabled: true`; a plain Field has no
    `aria-invalid`, `aria-required` or `aria-disabled` key;
  - a Field with an empty Label never gets `aria-labelledby`.
- Red-then-green proof: the test fails when the `labelText` gate in
  `useFieldControl` is forced true (first commit then names the label), and
  when the `aria-labelledby` assignment is deleted. Both edits are reverted;
  the result is recorded under Verification.
- Rollback: delete the test file.

## Phases

- [ ] Phase 1: add `react-test-renderer` to the devDependencies of
      `packages/ui/package.json` at the exact version `react` resolves to in
      `pnpm-lock.yaml` (19.2.4 today), so the two never skew; write
      `packages/ui/test/field-control-native.test.ts` as above, run the red proofs, run `pnpm test:unit`, `pnpm lint` and the
      typecheck the repository's checks run (which covers `src` only, not the test
      file).

## Verification

- `pnpm exec vitest run --project=unit packages/ui/test/field-control-native.test.ts` → passes.
- Same, with the `labelText` gate forced true → fails on the first-commit
  assertion.
- Same, with the `aria-labelledby` assignment deleted → fails on the
  after-effects assertion.
- Same, with the `FieldRow` redirect removed → fails on the `Field.Row`
  identity assertion.
- `pnpm test:unit --run` → all pass (without `--run`, an interactive terminal stays in watch mode).
- `pnpm lint` → exit 0.
- `pnpm typecheck` → exit 0.
- `git diff --exit-code origin/main -- packages/ui/src` → exit 0 (both red-proof edits reverted).

## Decision log

- 2026-12-22: `index.native.ts` does not export `useFieldControl` or
  `FieldControlProps` (lang:typescript review). Per the ticket, a native
  difference is filed as its own greenrack ticket, not patched here.
  decided-by: agent (ADR-0080).

- 2026-12-22: `react-test-renderer` (test-only devDependency,
  deprecated upstream), not a mocked `react`: the existing native mocks are
  stateless, and a hand-rolled stateful one would test its own semantics. decided-by: agent (ADR-0080).

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,tui,unix body-sha=6e221763ba52 -->
