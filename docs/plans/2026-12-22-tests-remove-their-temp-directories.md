---
canonical: decisions:docs/plans/2026-12-22-tests-remove-their-temp-directories.md
phases: [5]
status: done
branch: prog/follow-ups/f565-tests-remove-their-temp-dirs
ticket: decisions:follow-ups/f565-tests-remove-their-temp-dirs
canonical-plan-id: p-01MAFXG5GPWAH4HYS9GW3S2745
---

# Tests remove their temp directories (pointer)

This repository's slice of the canonical plan in decisions: Phase 5.

## Code review

- greenrack: lang:typescript, unix (backend, lang:rust, tui left out: one vitest setup file beside the same script)

## Recorded

| Input                                                                                    | Expected                | Observed                                                                                                                               |
| ---------------------------------------------------------------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `unit` project without the `globalSetup` entry (what `origin/main` does), empty `TMPDIR` | entries left            | 203 entries, run cut at 550 s under load                                                                                               |
| full `unit` project on the branch                                                        | 0 entries of ours       | 1146 of 1153 passed, 0 entries of ours; the 7 failures were 5 s timeouts at load 900, and their 5 files passed on a rerun (230 of 230) |
| `cargo test --workspace` on the branch                                                   | 0 entries               | 46 passed, 0 entries                                                                                                                   |
| a failing unit test                                                                      | red, 0 entries          | exit 1, 0 entries                                                                                                                      |
| a passing unit test, then a removal that fails                                           | exit 1, directory named | exit 1, directory and `lsof` command on stderr                                                                                         |
| SIGKILL of vitest                                                                        | removed by the next run | our directory removed by the next run                                                                                                  |
| the `globalSetup` entry removed                                                          | unit test red           | red                                                                                                                                    |
| `TMPDIR` set but empty                                                                   | `/tmp` used             | 6 of 6 passed, nothing left in `/tmp`                                                                                                  |

The `runner` line deleted was checked in greenspotter, whose script and test are
the same. Two entries are other tools' own: `node-compile-cache`, one directory
Node shares between runs, and vitest's `<id>/ssr`, which it leaves only when
SIGKILLed and makes before any configuration runs.

## Implementation review

- implementation-review (opus): approve-with-changes, 2 fixed; Delta approve. 93k + 30k tokens, 72 s + 29 s.
- lang:typescript (sonnet): approve-with-changes, 4 fixed; Delta approve. 52k + 17k tokens, 39 s + 9 s.
- unix (sonnet): approve-with-changes, 2 fixed; Delta approve. 57k + 16k tokens, 49 s + 9 s.
