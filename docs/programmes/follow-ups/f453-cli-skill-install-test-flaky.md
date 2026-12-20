+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The `skill install` test in the CLI suite fails intermittently

## Question

The f451 session saw `cli.test.ts` (the `skill install` test) fail in an earlier full run and one `extension.test.ts` test fail in the last. f449 (grh pointer test) and f423 (popover test) fixed timeouts under load for two other tests; was either of these two failures before f449 merged, and does the `skill install` test still fail on `origin/main`? Found in f451.

## Look at

- `packages/cli/test/cli.test.ts`, the `skill install` test, and how it spawns `dist/bin.js`.
- f449's and f423's Resolutions: the timeouts chosen.
- Root `pnpm test:unit` on `origin/main`, three runs in a row, under load.

## Answer looks like

Timings for the test alone and in the full suite, then a per-test timeout sized from them or the cause it is not a timeout. The root `pnpm test:unit` passes three times in a row.
