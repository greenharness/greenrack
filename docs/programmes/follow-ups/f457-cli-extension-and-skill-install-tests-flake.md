+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The packages/cli skill-install and grh-pointer tests fail intermittently

## Question

f449 gave the grh pointer test in `packages/cli/test/extension.test.ts` a 30 s timeout and a 10 s SIGKILL cap on each spawn, and the suite then passed three times in a row. A later full run under `pnpm test:unit` still failed one test in `extension.test.ts`, and an earlier run failed the `skill install` test in `packages/cli/test/cli.test.ts`. Both fail only under load, not on their own. Which tests in `packages/cli` fail under load, and why?

## Look at

- `packages/cli/test/cli.test.ts`, the `skill install` test.
- `packages/cli/test/extension.test.ts`, the grh-pointer test and its spawn timeouts.
- f449 and f423, for the earlier timeout and build fixes.

## Answer looks like

A recorded result from repeated `pnpm test:unit` runs under load, naming each failing test and its failure. The cause is fixed in the test or its spawn, not by raising timeouts again, or the cause is filed as its own follow-up.
