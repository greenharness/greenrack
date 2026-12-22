+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Run the `amont land` gate on the zod waiver's final head

## Question

f517 (greenrack#428) merged as `c748014`, but its session never ran the `amont land` gate on that final head: `pre-push-registry` went to the cluster and was not waited on. Does `amont land` pass on the merged head of the zod waiver, so the waiver's tree is known to clear every push gate?

## Look at

- The plan `docs/plans/2026-12-21-audit-js-zod-waiver.md` (its Verification names the gate).
- `amont land` (its output and exit code), run from a worktree of `origin/main` at or after `c748014`.

## Answer looks like

`amont land` on that head exits 0, with `pre-push-registry` reported as passed. The Resolution records the command, the head sha and the exit code. If a gate fails, file the failure as a new `afk` ticket and keep this one open.

## Resolution

Base under test: `origin/main` at `d6bbd3756`, which contains the waiver merge `c748014`. The bare head cannot be landed as the test: with no pushed file, `greengate list --json --stage pre-push --pushed` reports `registry` and `audit-js` as inert. This commit changes one `.md` file, so both gates run on the waiver's tree.
