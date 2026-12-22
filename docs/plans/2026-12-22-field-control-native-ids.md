---
status: done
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
  version), so effects run and state updates re-render; the probe records its
  hook result in a `useLayoutEffect` on every commit, so the first record is
  the first commit. `react-strict-dom`'s `html` is a proxy of string host types,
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
- Rollback: delete the test file and revert the `react-test-renderer` and
  `@types/react-test-renderer` lines in `packages/ui/package.json` and
  `pnpm-lock.yaml`.

## Phases

- [x] Phase 1: add `react-test-renderer` 19.2.4 (and, from the code review, `@types/react-test-renderer` 19.1.0) to the devDependencies of `packages/ui/package.json` with the lockfile; write `packages/ui/test/field-control-native.test.ts` as above; run the red proofs, `pnpm test:unit --run`, `pnpm lint` and `pnpm typecheck` (which covers `src` only, so the test file was type-checked once with a throwaway config).

## Verification

Input → expected → actual, on the final tree unless said.

- `pnpm exec vitest run --project=unit packages/ui/test/field-control-native.test.ts` → passes → 6 of 6 pass, no `act` warning on stderr.
- Same, `labelText` gate forced true → fails on the first commit → 3 fail, among them "names the label only after it registers its text".
- Same, `aria-labelledby` assignment deleted → fails after effects → 3 fail, the same test among them.
- Same, `FieldRow` redirect removed → fails on `Field.Row` identity → 1 fails, "loads FieldRow.native".
- `git diff --exit-code origin/main -- packages/ui/src` → exit 0 → exit 0 after each red proof.
- Test file type-checked with a throwaway tsconfig extending `packages/ui/tsconfig.json` → exit 0 → exit 0.
- `pnpm test:unit --run` (round 1 tree) → all pass → 1150 pass, 4 fail: 4 `packages/cli` tests timed out (5 s and 120 s) at host load average ~950. Rerun alone: 90 of 91 pass; `popover.test.ts` "registry and CLAUDE.md are current" times out at 120 s (139 s), and its command `node scripts/build-registry.mjs --check --check-docs` run directly exits 0 in 2 m 11 s.
- `pnpm lint` → exit 0 → exit 0, 10 warnings, none in the new file; again at the pre-commit gate of `18e7cc03a`.
- `pnpm typecheck` → exit 0 → a direct run timed out at 580 s under load; the pre-commit gate of `18e7cc03a` ran it to the end, every package Done, `packages/ui` with both `tsconfig.json` and `tsconfig.native.json`, 0 errors.

## Decision log

- 2026-12-22: `index.native.ts` does not export `useFieldControl` or
  `FieldControlProps` (lang:typescript review). Per the ticket, a native
  difference is filed as its own greenrack ticket, not patched here.
  decided-by: agent (ADR-0080). A ticket session files nothing: f361's report lists it under leftovers, and the drive's fold files it in greenrack.

- 2026-12-22: `react-test-renderer` (test-only devDependency,
  deprecated upstream), not a mocked `react`: the existing native mocks are
  stateless, and a hand-rolled stateful one would test its own semantics. decided-by: agent (ADR-0080).

- 2026-12-22: the fleet pack refresh (`.adr/packs/decisions.pack`, commit stamp only) rides this branch as its first commit (worktree-task Start: `greentopo add --check` was behind).
- 2026-12-22: `@types/react-test-renderer` 19.1.0, the newest 19.x below the renderer's 19.2.4, so the renderer API is typed (lang:typescript code review). decided-by: agent (ADR-0080).
- 2026-12-22: the relais run for the test was refused before it started (`native_unpriced`: no pricing entry for `claude-sonnet-5-6` in `machine.toml`), so the test was written by hand.
- 2026-12-22: interface review skipped: the diff is a test file and two devDependencies, with no rendered interface.

## Outcome

The native build gives a custom control the same wiring as the web: `useFieldControl()` returns the Field's control id (the Label's `for`), `aria-labelledby` only from the commit after the label registers its text, `aria-describedby` with the description then the error id while each is mounted, and `aria-invalid`, `aria-required`, `aria-disabled` only while they hold, per Field. One difference: `index.native.ts` does not export `useFieldControl` or `FieldControlProps`, so a native consumer cannot import the hook from the package yet.

## Implementation review

- implementation-review: round 1 approve-with-changes (93k, 47 s): plan closed, verification recorded, stale text fixed, pack refresh explained; export ticket left to the fold. Delta approve (38k, 49 s).
- lang:typescript: round 1 approve-with-changes (51k, 107 s): types added, `act` from `react`, explicit `'none'` label, all fixed. Delta approve (17k, 20 s).

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,tui,unix body-sha=6e221763ba52 -->
