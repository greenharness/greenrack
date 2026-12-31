+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The no-nested-card hint names a command consumers can run

## Question

The `greenrack/no-nested-card` message ends `Run: greenrack guide:ui/composition`
(`packages/eslint-plugin/src/rules/no-nested-card.ts:38`). A consumer repository
usually has no `greenrack` binary on its PATH, so the hint fails where the warning
is read. Does it work there, and if not, what should it say?

Found by f23 (greenrack#465).

## Look at

- `packages/eslint-plugin/src/rules/no-nested-card.ts` (the message) and its test.
- Whether `npx @greenharness/greenrack-cli guide:ui/composition` prints the guide, as
  the CLAUDE.md lookups do (`npx @greenharness/greenrack-cli <Name>`).
- Any other `greenrack/*` rule message that names a bare `greenrack` command.

## Answer looks like

A greenrack PR where each rule message names a command that runs in a consumer
without the CLI installed (likely `npx @greenharness/greenrack-cli guide:ui/composition`),
checked by running it in a scratch directory, with the rule test updated.
