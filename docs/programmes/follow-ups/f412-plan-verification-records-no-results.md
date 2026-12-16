+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The f406 plan's Verification section lists commands and no results

## Question

The plan that landed f406 (greenrack#334) has a Verification section that names the commands to run and records no outcome for any of them: no exit code, no count of passing tests, no line of output. The implementation review read that as a gap. What form should a plan's Verification take so that the record of what was run and what it showed lives with the plan, not only in the PR's check list?

## Look at

- The plan for f406 in `docs/plans/` (the Verification section) and the plan template that `worktree-task` and `plan-review` expect.
- The PR #334 check list, which holds the nine passing checks and nothing from the local run.

## Answer looks like

A recorded decision on the Verification format: each command is listed with the result it produced (exit code, and the line that proves it), written when it ran, and the plan template or `worktree-task` names that shape. The change names the plan it was checked against.
