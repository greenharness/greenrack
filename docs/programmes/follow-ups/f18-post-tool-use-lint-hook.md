+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = ["f19-no-nested-card-rule", "f23-nested-card-rule-14-day-sample"]
repos = ["greenrack"]
+++

# hook install writes a PostToolUse lint hook

## Question

f16 adopted lint on edit, advisory. Add a `PostToolUse` wiring on `Edit|Write|MultiEdit` to `greenrack hook install` that lints the edited `.ts`/`.tsx` file and returns `greenrack/*` findings in the same turn, reporting only what the edit changed.

Go/no-go before building: f19 has merged and its `greenrack/no-nested-card` warnings have been seen in use. If they are few, stop and close this ticket without building the hook.

## Look at

- `packages/cli/src/hook-script.ts` (`HOOK_MIN_CLI`, scripts) and `packages/cli/src/commands/hook.ts` (`WIRINGS`, `--check`).
- f16 Resolution, gap 2.
- impeccable at `bdcf4f1` (github.com/pbakaus/impeccable): `crates/hook/src/stop_baseline.rs` and `edit_scope.rs`. They keep two rules: never use HEAD as the baseline (the tree may already be dirty), and an ambiguous payload means silence.

## Answer looks like

A greenrack PR where install writes the script and wiring beside the other two, `--check` reports drift on it, and a test edits a file with a raw element and sees the finding, then a clean file and sees nothing. A minor changeset.

- **Which findings.** A `PostToolUse` payload carries the edit but not the file as it was, so keep no snapshot. For `Edit` and `MultiEdit`, the changed lines are where the edit's `new_string` sits in the file now; report only findings on those lines (a `no-nested-card` finding also counts when the span's enclosing JSX element contains it). A `Write` reports every finding. When `new_string` is empty, occurs more than once, cannot be found, or the edit is `replace_all`, report nothing. No state is stored between calls. A finding in a span that cannot be located is lost; an advisory hook accepts that.
- **How it reaches the agent.** Findings go out as `hookSpecificOutput.additionalContext` JSON on stdout, diagnostics on stderr, and every path exits 0 (ESLint absent, crashed, timed out, unparseable payload): exit 2 would block the turn, and the script's rule is that it never does. Confirm the current Claude Code `PostToolUse` contract against its documentation first, since plain stdout on exit 0 may not reach the model. A test asserts the exact shape.
- **What it prints.** At most 10 lines, `path:line rule-id message`, then `+N more: run greenrack lint <path>`. Nothing when clean. A 30-finding edit prints at most 12 lines of at most 80 columns.
- **Bounded and local.** Only the repository's own `node_modules/.bin/eslint` (no npx, no network), a 5-second bound below the hook's own timeout, silent on timeout. The PR records the median time per edit, ESLint cold and warm. The edited path comes from the payload via node, goes after `--`, and is dropped when outside the repository or not a regular file.
- **Wiring.** `Wiring` gains a `matcher` (`Edit|Write|MultiEdit`), written on install and compared by `--check`; a hand-edited matcher reports drift. Drift output names the file, what is missing and the fix command `greenrack hook install`, with no colour and nothing extra when clean. When ESLint is absent, `--check` says `eslint not found: edit hook will stay silent` and still exits 0.
- **Versioning.** The PR decides whether `HOOK_MIN_CLI` is raised, updates the `^7` regenerate comment, and updates the hook paragraph of `CLAUDE.md` (it says two hooks).
- **Tests.** A file already holding a raw element, edited on another line: nothing printed. An edit that adds one: exactly one finding on that line. A new file: all findings, capped. Each ambiguous case above prints nothing. Exit 0 on a killed ESLint. `--check` reports drift when the wiring or its matcher is changed.

## Resolution

gist: not built; f23 found one real `greenrack/no-nested-card` warning across seven repositories, under the five that would justify an edit hook.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f18-post-tool-use-lint-hook.md.

The go/no-go above said to stop and close this ticket when the warnings are few. f23 (greenrack#465) linted each consumer's `origin/main` with plugin 7.22.0 and found one warning, a real nest in social-planner `app/components/editorial/PeriodsGates.tsx:175`, and no waivers. No consumer had upgraded to a release carrying the rule, so a later sample with the warning in use could reopen this.
