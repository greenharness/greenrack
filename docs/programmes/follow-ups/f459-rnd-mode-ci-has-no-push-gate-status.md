+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The repository is in rnd mode but its CI posts no greensummit/push-gate status

## Question

greenrack#389 (f451) merged on every check being green, because the repository is in `rnd` mode and its CI has no job that posts the `greensummit/push-gate` status. Does `rnd` mode require that status, and if so, which workflow should post it? If it does not, is the merge-on-green path the intended one?

## Look at

- `.github/workflows/` for any job that posts a `greensummit/push-gate` status or calls the push gate.
- The repository's `rnd` mode setting and the greensummit documentation for that mode.
- Branch protection on `main`, for which checks are required.

## Answer looks like

A recorded answer: either the status is required and a CI job posts it (filed and done as its own change), or `rnd` mode does not require it and the note in the merge-when-green path says so.

## Resolution

gist: `rnd` mode requires `greensummit/push-gate` on a PR, but greenrack's CI is not yet migrated, and the migration is t03 of the `rnd-ci-rollout` programme in `decisions` (open, blocked by t02); until then the merge path is every check green.

- ADR-0094 (`ci.project-mode`, `work.landing`): in `rnd` a PR runs only a verify-only job that posts `greensummit/push-gate`, and the agent merges on that status being `success`; in `maintenance` it merges on every check green. `greengate.conf` has `set mode rnd` (since `224a1ae46`).
- `.github/workflows/ci.yaml` has no `mode` job and posts no such status: every job runs on every PR. `main` has no branch protection and requires no status context.
- The gap is known: `rnd-ci-rollout` t03 ("Migrate the Rust repositories' CI to the mode job") lists greenrack and is still open. A job written here would duplicate t01's design, so none was.
- So #389's merge on all-green was the safe path, not a bypass: a PR with no `push-gate` is judged on every check. The merge-when-green path needs no change; once t03 lands for greenrack, merge on `push-gate`.

decided-by: agent (ADR-0080)
