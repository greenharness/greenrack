---
status: active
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

- [ ] Phase 1 — make the three commands match: `.github/workflows/ci.yaml`
- [ ] Phase 2 — close the ticket:
      `docs/programmes/follow-ups/lacy-kitten-greenrack-ci-steps-run-the-gate-s-commands.md`
      (in decisions, its own pull request, after the greenrack one merges)

## Decision log

- 2027-01-01 — Change the steps, not the gate or the skip, because the gate's
  built-in match accepts exactly these spellings and the skip keeps saving the
  run.

## Verification

- Phase 1: `greengate tree-parity` on the branch → prints no warning (today:
  three, at `ci.yaml` lines 241, 323 and 385).
- Phase 1: vitest `parseCLI('vitest --project=unit -- --run')` → `run` unset and
  `--run` under `options['--']`, the same parse otherwise as without it.
- Phase 1: `pnpm run typecheck` on the branch → exit 0.
- Phase 1: after the merge, before Phase 2, the main push run → `Validate` /
  `Typecheck` runs `pnpm run typecheck` with conclusion `success` or skipped
  as attested, and `greensummit/main-tests` shows no new red. The pull request
  runs only `mode` (`rnd`), and the Unit tests and visual & a11y steps do not
  run on main either while `rnd`: for those two, `tree-parity` and the
  `parseCLI` check are the proof.

## Outcome

pending

<!-- panel: repos=greenrack,decisions adds= reviewers=backend,platform body-sha=ad1808c14485 -->
