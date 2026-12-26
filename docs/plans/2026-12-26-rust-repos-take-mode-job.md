---
canonical: decisions:docs/plans/2026-12-26-rust-repos-take-mode-job.md
phases: [4]
ticket: decisions:rnd-ci-rollout/t03-migrate-rust-github
canonical-plan-id: p-01MAQVYP50MFZB444WCP9MMQDE
status: done
---

# The Rust repositories take the mode job (greenrack)

Part of [The Rust repositories take the mode job](https://github.com/fredericrous/decisions/blob/main/docs/plans/2026-12-26-rust-repos-take-mode-job.md).

## Code review

- greenrack: backend, platform (the rest left out: workflow files, no Python)

The branch also refreshes the vendored decisions pack, behind when it started: a
refresh rides the change at hand, never a sweep of its own.

## Implementation review

- implementation-review: approve-with-changes twice; every finding fixed. 144k tokens, 143 s.
- backend: approve-with-changes, then approve on the Delta. 106k tokens, 82 s.
- platform: approve, no finding. 73k tokens, 57 s.

## Outcome

- #458 merged as `863c94d` on `greensummit/push-gate` `success`, with `format`, `lint`, `validate`, `test`, `native`, `rust` and `main-tests` skipped on the pull request.
- Main's run 51906168530 passed every job and posted `greensummit/main-tests` `success`, `main green`.
