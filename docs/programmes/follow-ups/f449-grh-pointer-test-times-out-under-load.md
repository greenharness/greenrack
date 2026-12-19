+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The grh pointer test in the CLI suite times out under load

## Question

The session that shipped f439 (greenrack#368) saw one `packages/cli/test/extension.test.ts` test in `describe('the grh pointer')` time out at vitest's default 5 s. It took this for load flakiness, since its change touched no install spawn, and did not run it again. The second test of that block ("adds one stderr line to hook install and skill install…") spawns `dist/bin.js` four times in a row with no timeout of its own. Is it a timeout under load that a per-test timeout fixes, as f423 did for the popover test (120 s), or does it fail on `origin/main` alone too?

## Look at

- `packages/cli/test/extension.test.ts`, `describe('the grh pointer')` (around line 446): the four `spawnSync` calls.
- `packages/cli/test/popover.test.ts` and f423's Resolution: the timeout chosen there.
- The root `pnpm test:unit` run, after `packages/cli/test/global-setup.ts` has built `dist/`.

## Answer looks like

Timings for the test run alone and under the full parallel suite, and then either a per-test timeout sized from those timings or the cause it is not a timeout. The root `pnpm test:unit` passes three times in a row.
