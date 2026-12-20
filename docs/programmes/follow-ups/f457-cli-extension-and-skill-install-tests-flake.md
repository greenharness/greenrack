+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: the `skill install` flake was the `npm pack --dry-run` spawn (19.6 s under 24 busy loops); it is now a `files` check, and the grh pointer test is split in two.

Repeated `pnpm exec vitest run --project=unit packages/cli/test` under 8 and 24 `yes` busy loops passed 451/451 four times, so no failure reproduced here; the timings named the slow tests. `cli.test.ts > skill install > packs skills/...` spawned `npm pack` (19.6 s loaded, riding its 60 s cap); `extension.test.ts` grh pointer ran four node spawns in one test (4.1 s loaded, over the 5 s default before f449). Fixed in the tests, no timeout raised: the pack test reads package.json `files` and the SKILL.md files (ci.yaml still runs `npm pack --dry-run`), and the pointer test is one test per command (two spawns each, about 2 s loaded). Both files pass 87/87 under 24 loops.
