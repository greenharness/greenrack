---
status: done
branch: prog/follow-ups/snug-ribbon-greenrack-vitest-ssr-dir-left-on-sigkill
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/snug-ribbon-greenrack-vitest-ssr-dir-left-on-sigkill
plan-id: p-01MB94QGX322R6HJHBNHSKGTGA
---

# Vitest ssr dir inside TMPDIR

## Review panel

👉 **Decide:** none — drive ticket; the one bet is that TMPDIR at config load covers vitest's dirs.
**Changed by review:** signal checks; guard and exit-listener test; setup-failure message.
📍 greenrack · 1 phase · 736 words · next: Phase 1. Panel: backend, lang:typescript, tui, unix (sonnet-5-6).
**Verdicts:** 4 approve-with-changes; 2 carried; words 371 → 736 (×1.98).
codex (cli): approve-with-changes, 1 carried. 📄 Full reviews: [sidecar](2027-01-01-vitest-ssr-dir-inside-tmpdir.reviews.md)

## Picture

```
before                     after
$TMPDIR/                   $TMPDIR/
  <id>/ssr      (stays)      c<host>.<pid>/   (next run removes it)
  c<host>.<pid>/ (swept)       <id>/ssr
                               test dirs
```

Vitest's `<id>/ssr` moves inside the directory the next run already sweeps.

## Goal

A vitest run of greenrack that is SIGKILLed leaves no `<id>/ssr` directory once
the next run ends. The run's own TMPDIR is set when `vitest.config.ts` loads,
before vitest picks where to write its transformed modules.

## Non-goals

- No wrapper around the `vitest` command: a direct `pnpm vitest` would miss it.
- No change to `scripts/test-tmpdir.sh` or to the directory names it shares.
- No removal of `<id>` directories that runs left before this change.

## Code review

- greenrack: backend, lang:typescript, unix, tui

## Behaviour

- `vitest.config.ts` calls `ownTmpdirForThisProcess()` from
  `scripts/test/tmpdir-setup.ts` at load. It makes `c<host>.<pid>`, points
  TMPDIR at it, and removes it on the process `exit` event. A failed removal
  sets exit code 1 only when the code is zero or unset (`process.exitCode ||= 1`),
  so 130 and 143 are kept.
- If the directory cannot be removed at `exit`, the message says that the run is marked failed (exit 1) for that reason, as well as the path and the `lsof +D` command.
- The config is evaluated twice in one process (measured), so the call is
  guarded by a `Symbol.for` property on `globalThis`.
- Each project's `tmpDir` is then inside that directory, so `<id>/ssr` is too.
  A SIGKILLed run leaves only `c<host>.<pid>`, which the next run removes with
  the existing dead-pid sweep.
- The `storybook` project gets the same TMPDIR; before, only `unit` had one.
- SIGINT and SIGTERM reach `exit` only because vitest's own signal listeners
  call `process.exit()`. A run that dies without the event leaves
  `c<host>.<pid>` for the next run's sweep.
- Windows is unchanged. The `unit` project's `globalSetup` keeps only the CLI build.
- If the directory cannot be made (root missing or unwritable), config load
  fails for both projects with a `tmpdir-setup:` message that names the root,
  says to check that it exists and is writable, and, when the root is not
  `/tmp`, to run again with `TMPDIR=/tmp`. The error keeps the original as its
  `cause`.
- The default export of `tmpdir-setup.ts` is deleted;
  `ownTmpdirForThisProcess()` takes over its win32 skip and its
  empty-TMPDIR fallback to `/tmp`.

Measured on vitest 4.1.12: the root `Vitest._tmpDir` is picked before the config
loads, but nothing is written there when the run has projects.

## Phases

- [x] Phase 1 — set the run's TMPDIR at config load and test it:
      `vitest.config.ts`, `scripts/test/tmpdir-setup.ts`,
      `scripts/test/tmpdir-setup.test.ts`

## Decision log

- 2027-01-01 — config load rather than `globalSetup` or a wrapper, because a
  project's `tmpDir` is picked before `globalSetup` runs, and the config covers
  every way vitest starts.
- 2027-01-01 — kept the review additions past ×1.25 of the first body, each a
  check that fails on one way the change can break (decided-by: agent, ADR-0080).

## Verification

- Phase 1: `pnpm test:unit --run` passes, and a new test finds the run's `ssr`
  directory under its own TMPDIR (red without the config call).
- Phase 1: a test spawns `node` with a scratch TMPDIR, imports
  `tmpdir-setup.ts` and calls `ownTmpdirForThisProcess()` twice. The child's
  TMPDIR is a direct child of the scratch directory (red without the guard), and
  the scratch directory is empty after the child exits (red without the `exit`
  listener).
- Phase 1: SIGKILL the vitest process of a unit run in a scratch TMPDIR (the
  pid in the directory's name, not the `pnpm` parent) → no `<id>` directory at
  the scratch root, and `<id>/ssr` is under `c<host>.<pid>`;
  after a second run the scratch TMPDIR is empty.
- Phase 1: a passing run whose scratch root is made read-only mid-run exits 1
  and ends with the removal message.
- Phase 1: one storybook story file run in a scratch TMPDIR passes in the
  browser; while it runs, every `<id>` directory is under `c<host>.<pid>` and
  none is at the scratch root; after it the scratch TMPDIR is empty.

- Phase 1: SIGINT the vitest process of a unit run in a scratch TMPDIR → the
  scratch TMPDIR is empty once it exits, with no second run.
- Phase 1: SIGINT and SIGTERM to a storybook run, and SIGTERM to a unit run →
  status 130 or 143, no "cannot be removed" message, empty scratch TMPDIR.
- Phase 1: `TMPDIR=/nonexistent vitest --run --project unit` exits non-zero and
  prints the `tmpdir-setup:` message with the path and the next step (run
  through `vitest`: `pnpm` itself dies on a missing TMPDIR before vitest starts),
  and a test spawns `node` with a missing TMPDIR and reads the same message.

Observed on 2027-01-01, on the round-2 code (commit b48df2d9f, macOS, vitest 4.1.12):

- `pnpm test:unit --run`: exit 0, 77 files, 1176 tests; `tmpdir-setup.test.ts` 10 of 10.
- SIGKILL of the unit run's vitest pid (78854): root held only `c9609.78854`, with
  `<id>/ssr` inside it; a second run exited 0 and left the root empty.
- Root made read-only mid-run: exit 1, with the removal message and the
  "marked failed (exit 1)" line.
- SIGINT / SIGTERM of a unit run: exit 130 / 143, no "cannot be removed", root empty.
- `Kbd.stories.tsx` in the storybook project: exit 0, 3 tests; no entry at the root
  but `c<host>.<pid>` while it ran; root empty after. SIGINT / SIGTERM: 130 / 143,
  no "cannot be removed", root empty.
- `TMPDIR=/nonexistent vitest --run --project unit`: exit 1 with
  "tmpdir-setup: cannot set up a directory under /nonexistent. …, or run again with `TMPDIR=/tmp`."
- After edddc970c: `tmpdir-setup.test.ts` 10 of 10 again; read-only root mid-run: exit 1,
  the four `tmpdir-setup:` lines (`lsof +D` and `ls -ld` each on its own line).

## Implementation review

- Round 1 (tree cbc708fa1ac5): approve-with-changes x5 (implementation, backend, lang:typescript, unix, tui); all five findings fixed in b48df2d9f.
- Delta (b48df2d9f): approve from backend, lang:typescript, unix; implementation approve-with-changes (record named no observed results: fixed above).
- Delta tui approve-with-changes: a left-directory error was wrapped in root advice (now rethrown as is); a long exit line (split). Both fixed in edddc970c.
- Confirming Delta (edddc970c): implementation approve, tui approve (~50k/29s, ~45k/23s). The rethrow path has no test (hard to stage a pid-named dir in advance).
- deliberate: unquoted paths in the `lsof` / `ls -ld` hints (unix, by hand): the same as `scripts/test-tmpdir.sh`'s messages; a TMPDIR with spaces is not a case this repo's runs have.

## Outcome

Done 2027-01-01: vitest's `<id>/ssr` now lives under the run's `c<host>.<pid>`, which the next run sweeps after a SIGKILL; every Verification check passed (Observed, above).

<!-- panel: repos=greenrack adds= reviewers=backend,lang:typescript,tui,unix body-sha=3a7f04d4dd6f -->
