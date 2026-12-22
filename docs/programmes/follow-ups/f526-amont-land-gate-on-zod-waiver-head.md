+++
type = "task"
mode = "afk"
status = "closed"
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

gist: `amont land` exits 0 on the zod waiver's tree, with `pre-push-registry` run on the cluster and passed; `audit-js` still warns, on `plist` and `domutils`, which no waiver covers.

- Command: `amont land --detach --json`, then `greengate land --wait <receipt>`, which exits with the land's code (greengate 6.24.0; `amont` is its alias).
- Head sha: `3e6a6300d755302a60e4acbdff8f6cf585113476`, one commit that edits only this ticket, on `origin/main` at `d6bbd3756`, which contains the waiver merge `c748014`. This branch was rebased afterwards, so that sha is the one tested, not the one merged. With no file to push, `greengate list --pushed` reports `registry` as inert, so the land needed a commit that changes a `.md` file.
- Exit code: 0. The receipt says `"status":"landed"`, `"owed":["pre-push-registry"]`, `"unpassed":[]`, and `git ls-remote` shows the same sha.
- `pre-push-registry`: `placement: cluster`, `registry: running on the cluster`, `rehearsal of 3e6a6300 passed`, then attested on x86_64-linux. This time the land waited for the result.
- The other push gates attested: `branch-protect`, `branch-pattern`, `secrets`, `pull-rebase`, `audit-rust`. The four test gates (`run-tests-js`, `cargo-test`, `go-test`, `pytest`) did not run: project mode `rnd` skips them.

What this does not prove: a `v*` tag push. `audit-js` only warns on a branch land, and it warned that the tree will block one. On 2026-12-23 it counts 2 high in the root workspace and 4 high in `examples/native`. `pnpm audit` (with `--ignore-workspace` for the example, which otherwise audits the root) names them:

- GHSA-mrhx-c7xc-m3w5, `zod@3.25.76`, example only: still reported, and covered by the waiver until 2027-03-20.
- GHSA-rwwr-mcmf-whxp, `plist@3.1.1`, example only: no waiver; ticket f528.
- GHSA-42h4-gpjh-8xhf and GHSA-67qx-9g9r-35qr, `domutils@3.2.2` through `react-native-svg > css-select`, root and example, patched in 4.1.0: no waiver and no ticket when this was written.
