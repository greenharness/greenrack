---
status: done
branch: prog/follow-ups/f418-greenrack-changeset-dir-returned
repos: [greenrack]
ticket: decisions:follow-ups/f418-greenrack-changeset-dir-returned
plan-id: p-01MB1EKXGV05YC09Z10JA0G7NH
---

# Delete the returned changeset dir and guard it

## Review panel

📍 greenrack · 1 phase · 1 release · 445 words · next: done. Panel: backend, platform (sonnet-5-6).
**Verdicts:** 1 approve, 1 approve-with-changes; 3 carried; words 352 → 445 (×1.26). codex (approve-with-changes): 1 applied, 1 rejected.
👉 **Decide:** none — approve if a guard step in `mode` and `lint` is enough.
**Changed by review:** the check blocks the rnd push-gate; main-tests sees it; it reads the event's merge sha.
📄 Full reviews: [2026-12-29-changeset-dir-guard.reviews.md](2026-12-29-changeset-dir-guard.reviews.md)

## Picture

```
PR merge sha --> step in `mode` --> .changeset tracked?
                                    |-- no  --> push-gate posted
                                    `-- yes --> red, lists them, no push-gate
main push    --> step in `lint`  --> red goes into main-tests
```

The new step reads the tracked files of the tree and fails when
`.changeset/` holds any.

## Context

`.changeset/` was removed on 2026-12-15 (commit `c106dbbc7`). Nothing reads it.
A branch that was open at that moment then added `modal-drawer-focus-trap.md`
(commit `6487d50c3`, greenrack#335), so the directory is back on main.
The text in `CLAUDE.md` alone did not stop it.

## Behaviour

A pull request whose merge result tracks any file under `.changeset/` fails the
`mode` job, so `greensummit/push-gate` is not posted; the log lists the files and
says to move the note into the pull request description. A push to main runs the
same check in `lint`.

## Phases

- [x] Phase 1 (one PR): `.changeset/modal-drawer-focus-trap.md`, `.github/workflows/ci.yaml`, `CLAUDE.md`

Steps:

1. Delete `.changeset/modal-drawer-focus-trap.md`.
2. In `.github/workflows/ci.yaml`, add a step `No changeset` to the `mode` job,
   after the `mode` step and before `greensummit/push-gate`, outside the greengate
   marked blocks, with `if: github.event_name == 'pull_request'`. It fetches
   the event's merge commit `${{ github.sha }}` at depth 1, not the movable merge ref (the merge
   result, so a branch that only inherited an old changeset stays green) and fails
   when `git ls-tree -r --name-only FETCH_HEAD -- .changeset` prints anything.
   A failed fetch fails the step.
   For main, add a step to the `lint` job, before its leg report, with
   `if: ${{ !cancelled() && github.event_name == 'push' }}`, that fails when
   `git ls-files .changeset` prints anything.
   Both steps assign the git output first (`left=$(...)`, under `bash -e`), so a
   git error fails the step, and then test it for emptiness.
3. In `CLAUDE.md`, extend the Release notes line: CI fails a tree that holds one.

decided-by: agent (ADR-0080): the guard is two steps in greenrack's CI, not a greengate
built-in (only this repository has the rule) and not a `greengate.conf` hook
(editing that file makes every clone re-accept its declared checks).

## Non-goals

- A changeset tool or a changelog.
- Updating open branches; their merge result has no `.changeset/`.

## Code review

- greenrack: platform

## Verification

| Check                                        | Expected               | Observed (2026-12-29)                |
| -------------------------------------------- | ---------------------- | ------------------------------------ |
| Both step scripts on the branch tree         | exit 0                 | `mode` 0, `lint` 0                   |
| Both with a tracked `.changeset/probe.md`    | exit 1, names the file | 1 and 1, printed the file and advice |
| `mode` script on a commit that fetch refuses | non-zero               | 128, `not our ref`                   |
| `git ls-tree -r --name-only HEAD .changeset` | empty                  | empty                                |

The checks that need GitHub (the pull request's push-gate, a throwaway pull
request after the merge, the first main run) are recorded on the pull request.

## Implementation review

- implementation-review: approve-with-changes; 2 findings, both fixed in the closing commit; 84k, 34 s.
- platform: approve; no finding; 48k, 27 s.

<!-- panel: repos=greenrack adds= reviewers=backend,platform body-sha=43d8d93ccef9 -->
