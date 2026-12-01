+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# hook install writes a PostToolUse lint hook

## Question

f16 adopted lint on edit, advisory. Add a `PostToolUse` wiring on `Edit|Write|MultiEdit` to `greenrack hook install` that lints the edited `.ts`/`.tsx` file and returns `greenrack/*` findings in the same turn.

## Look at

- `packages/cli/src/hook-script.ts` (`HOOK_MIN_CLI`, scripts) and `packages/cli/src/commands/hook.ts` (`WIRINGS`, `--check`).
- f16 Resolution, gap 2.

## Answer looks like

A greenrack PR where install writes the script and wiring beside the other two, `--check` reports drift on it, and a test edits a file with a raw element and sees the finding, then a clean file and sees nothing. A minor changeset; `HOOK_MIN_CLI` raised only if the payload needs it.
