---
status: done
branch: prog/follow-ups/f449-grh-pointer-test-times-out-under-load
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f449-grh-pointer-test-times-out-under-load
plan-id: p-01MA87345H9NMH7W29FNW8KRH3
---

# grh pointer test timeout

## Review panel

👉 **Decide:** none — approve if a 30 s test timeout and 10 s spawn caps end the load flake.
📍 greenrack · 1 phase · next: Phase 1. Panel: backend, lang:typescript, tui, unix (sonnet-5-5), codex.
**Changed by review:** spawn `timeout: 10_000, killSignal: 'SIGKILL'`; grep check of the placement; no hard-coded test count.
**Verdicts:** round 2: 3 approve, 1 approve-with-changes; codex approve-with-changes; 8 carried; words 438 → 532 (×1.21); remove 0, merge 0.
📄 Full reviews: [2026-12-19-grh-pointer-test-timeout.reviews.md](2026-12-19-grh-pointer-test-timeout.reviews.md)

## Picture

none: a one-line test timeout change has no structure to draw.

## Goal

The CLI unit suite no longer fails on the grh pointer test when the machine is
loaded. The ticket asks whether the test fails on `origin/main` alone or only
times out under load; the timings below show that it times out under load, so
the fix is a per-test timeout sized from those timings.

## Non-goals

- The other `spawnSync` tests in `extension.test.ts` (a single spawn each,
  well under 5 s): left as they are.
- A global `testTimeout` for the `unit` project: it would also hide real
  hangs in the fast tests.
- Making `dist/bin.js` start faster.
- Splitting the test per command (`it.each`): the four spawns stay in one test, a timeout is enough.

## Code review

- greenrack: lang:typescript (backend, unix, tui left out: the change is one test's timeout argument; no CLI behaviour, output or service code changes)

## Behaviour

Measured on `origin/main` (`edf448b1f`), on this host, whose load average was
about 220 during the runs:

| Run                                    | "adds one stderr line…" | Result                   |
| -------------------------------------- | ----------------------- | ------------------------ |
| alone (`-t "the grh pointer"`), 3 runs | 2606, 3029, 2952 ms     | pass                     |
| root `pnpm test:unit`, run 1           | 4324 ms                 | pass                     |
| root `pnpm test:unit`, run 2           | 5672 ms                 | **timed out at 5000 ms** |
| root `pnpm test:unit`, run 3           | 4261 ms                 | pass                     |

The test spawns `dist/bin.js` four times, at about 0.7 s each when the test
runs alone. In the full suite each spawn takes over 1 s, so the four together
reach vitest's 5 s default. It fails only from load: alone it passes with
about 2 s to spare.

After the change, the test has its own timeout of `30_000` ms. That is about
ten times its time alone and about five times the slowest time measured under load.
It is the same value `doctor.test.ts` gives its spawning test. f423 used
120 s for `popover.test.ts`, which runs a whole build script; four CLI
spawns do not need that much.

## Phases

- [x] Phase 1 — a per-test timeout of `30_000` on "adds one stderr line to hook install and skill install…", as the third argument of `it` (the closing `}, 30_000)`), plus `timeout: 10_000, killSignal: 'SIGKILL'` in that test's `spawnSync` options, because vitest's timer cannot interrupt a synchronous spawn, so a hung spawn fails on a `result.error` assertion that names the command and the PATH case instead of blocking the worker: `packages/cli/test/extension.test.ts`; then the ticket's Resolution: `docs/programmes/follow-ups/f449-grh-pointer-test-times-out-under-load.md`

## Decision log

- 2026-12-19 — 30 s rather than f423's 120 s, because this test runs four
  CLI spawns, not a build, and its slowest measured time is 5.7 s.

## Verification

- Phase 1: `grep -n '30_000' packages/cli/test/extension.test.ts` → one hit, on the closing line of the "adds one stderr line…" test → line 495, `}, 30_000)`, the only hit.
- Phase 1: root `pnpm test:unit` three times in a row on the same loaded host → all tests pass each time (count recorded), and the test's reported time stays under 30 s → `pnpm test:unit --run` exit 0 three times, 1146 of 1146 passed each time; the test took 4898, 4754 and 4956 ms (load average 205 to 304).
- Phase 1: the spawn cap set to 1 ms in a scratch copy → the test fails on its own assertion, `skill install --check with PATH=…: expected Error … ETIMEDOUT to be undefined`, not a vitest timeout; the file was restored.
- Phase 1: the test alone → passes in 1614 ms.

## Implementation review

- implementation-review (opus), approve-with-changes (74k, 48 s): Phase 1 ticked and its wording now names the `result.error` assertion; both fixed in the plan.
- code-review-language typescript (sonnet), approve (60k, 11 s): deliberate: the 10 s caps can add up to 40 s, past 30 s, only when all four spawns run about 10 times slower than measured without hanging; the first hang is named at 10 s.

## Outcome

It was a timeout under load. The test now has a 30 s timeout and 10 s SIGKILL caps on its spawns, and the full suite passed three times on a loaded host.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,tui,unix,codex body-sha=5a984e0f8e62 -->
