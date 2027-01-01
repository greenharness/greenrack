---
status: active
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
  says to check that it exists and is writable, and gives the next command
  (`TMPDIR=/tmp pnpm test:unit --run`).
- The default export of `tmpdir-setup.ts` is deleted;
  `ownTmpdirForThisProcess()` takes over its win32 skip and its
  empty-TMPDIR fallback to `/tmp`.

Measured on vitest 4.1.12: the root `Vitest._tmpDir` is picked before the config
loads, but nothing is written there when the run has projects.

## Phases

- [ ] Phase 1 — set the run's TMPDIR at config load and test it:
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
- Phase 1: `TMPDIR=/nonexistent pnpm test:unit --run` exits non-zero and prints
  the `tmpdir-setup:` message with the path and the next command.

## Implementation review

approve-with-changes x5 (implementation, backend, lang:typescript, unix, tui), round 1 on tree cbc708fa1ac5; no finding fixed yet.

## Handoff

2027-01-01 held: relais run `run-66405930b7e70-10faf` ended cancelled (worker wall time). Its
successor `run-6640606f2c9d4-1079f` was accepted, and that code is committed here. No PR yet.

Next: fix the findings below, run every Verification check, take the review Delta, push, open the PR,
merge, then close the ticket in decisions.

- ssr test: also expect `basename(own)` to match `c<host>.<pid>` (it stays green without the config call).
- two-instance test: use `scratch()`, not `/tmp`; type the `JSON.parse` result.
- add a child-process case for `TMPDIR=/nonexistent`.
- setup failure: "cannot set up a directory under <root>", keep the cause (`Object.assign`, lib is
  ES2020); suggest `TMPDIR=/tmp` only when the root is not `/tmp`, without naming `test:unit`.
- `chmod` call: add a timeout. Removal message and the "cannot remove" throw: add `ls -ld`.

## Outcome

<!-- panel: repos=greenrack adds= reviewers=backend,lang:typescript,tui,unix body-sha=3a7f04d4dd6f -->
