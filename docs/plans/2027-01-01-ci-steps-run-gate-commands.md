---
status: done
branch: prog/follow-ups/lacy-kitten-greenrack-ci-steps-run-the-gate-s-commands
repos: [greenrack, decisions]
adrs: []
ticket: decisions:follow-ups/lacy-kitten-greenrack-ci-steps-run-the-gate-s-commands
plan-id: p-01MB8ZSWR556AR1TE73NZA1H7A
---

# CI steps run gate commands

## Review panel

📍 greenrack, decisions · 2 phases · 461 words · next: Phase 1. Panel: backend, platform (sonnet-5-6); codex (high effort): approve.
**Verdicts:** 2 approve; 0 carried; words 378 → 461 (×1.22).👉 **Decide:** none — approve if the three CI steps may simply spell their commands as the gate does.
**Changed by review:** the CI check that could not fail became a local typecheck and a post-merge check.
📄 Full reviews: [sidecar](2027-01-01-ci-steps-run-gate-commands.reviews.md)

## Picture

```
 today                               after this plan
 -----                               ---------------
 gate signs  pnpm test:unit          gate signs  pnpm test:unit
 CI skips    pnpm test:unit -- --run CI skips    pnpm test:unit
             (warned: differs)                   (same words, no warning)
```

The three skipped CI steps come to run the words their signature covers.

## Goal

A greenrack commit that runs the tree-parity check prints no "different
command" warning. Each CI step that is skipped on a signature of
`pre-push-run-tests-js` runs the command that signature covers. The map's goal:
each follow-up an agent noticed outside its own task is done or ruled out.

## Non-goals

- Changing `greengate.conf`, the gate, or which steps are skipped.
- Steps that are not skipped on a signature, such as the built `vars.css` test.
  Its `--` also files the test path under `options['--']`, so it runs the whole
  unit suite; the ticket's report lists that as a leftover.

## Code review

- greenrack: backend, platform
- decisions: none — markdown only

## Behaviour

In `.github/workflows/ci.yaml`, three `run:` lines change:

| job                           | today                     | after                |
| ----------------------------- | ------------------------- | -------------------- |
| lint, Unit tests              | `pnpm test:unit -- --run` | `pnpm test:unit`     |
| validate, Typecheck           | `pnpm typecheck`          | `pnpm run typecheck` |
| test, Run visual & a11y tests | `pnpm test -- --run`      | `pnpm test`          |

What CI executes does not change. Vitest's `parseCLI` files everything after
`--` under `options['--']`, so `--run` is ignored today, and vitest runs once
rather than watching because `CI` is set. `pnpm typecheck` and
`pnpm run typecheck` run the same script. The `if:` conditions stay.

## Phases

- [x] Phase 1 — make the three commands match: `.github/workflows/ci.yaml`

## Decision log

- 2027-01-01 — Change the steps, not the gate or the skip, because the gate's
  built-in match accepts exactly these spellings and the skip keeps saving the
  run.
- 2027-01-01 — Closing the ticket (formerly Phase 2) is the ticket protocol's
  step in decisions, not a phase of this plan; the check of the main run after
  the merge is recorded in that ticket's Resolution.

## Verification

- Phase 1: `greengate tree-parity` on the branch → prints no warning. Actual:
  no output, exit 0 (before: three warnings, at `ci.yaml` lines 241, 323 and
  385).
- Phase 1: vitest `parseCLI('vitest --project=unit -- --run')` → `run` unset and
  `--run` under `options['--']`. Actual: `run` undefined, filter `[]`,
  `options['--']` is `["--run"]`.
- Phase 1: `pnpm run typecheck` on the branch → exit 0. Actual: exit 0.
- The Unit tests and visual & a11y steps do not run while `rnd`
  (`mode != 'rnd'`): for those two, the first two checks are the proof.

## Implementation review

- implementation-review: approve-with-changes; plan records fixed (actuals, tick, post-merge row moved). 85k, 41 s.
- platform: approve, no findings. 53k, 26 s.
- backend: approve, no findings. 67k, 49 s.

## Outcome

The three skipped steps run the gate's commands; no behaviour change in CI.

<!-- panel: repos=greenrack,decisions adds= reviewers=backend,platform body-sha=ad1808c14485 -->
