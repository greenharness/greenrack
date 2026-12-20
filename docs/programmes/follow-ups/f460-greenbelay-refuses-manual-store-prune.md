+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Nothing refuses a manual `pnpm store prune`

## Question

`pnpm store prune` deletes store files with a hard-link count of 1, and esbuild's and msgpackr-extract's postinstall steps unlink the store copy of a file they replace. The next prune then removes a tarball the lockfile still pins, and `pnpm install --offline` fails. f455 (greenrack#393) restored the five packages on this host and added `scripts/pnpm-store-heal.mjs`, but no hook, rule or script stops a manual prune from running again. Filed from f455's leftovers.

## Look at

- The greenbelay rules and hooks that refuse a command before it runs, as the pattern to follow.
- `scripts/pnpm-store-heal.mjs` (`--check` and repair) and `docs/plans/2026-12-20-pnpm-store-heal.md`, for what the repair already covers.
- The shell history on this host shows the one manual `pnpm store prune`; no other caller exists.

## Answer looks like

A greenbelay rule refuses `pnpm store prune` (or runs `node scripts/pnpm-store-heal.mjs` after it, if a refusal is not possible), with a test that the rule refuses the command and lets `pnpm store add` and `pnpm install` through. After the change, `pnpm install --offline --frozen-lockfile` passes on the shared store.

## Resolution

- The shared store had lost esbuild 0.28.1 and 0.28.2 and msgpackr-extract 3.0.3 and 3.0.4 again; `node scripts/pnpm-store-heal.mjs` repaired them, `--check` exits 0, and `pnpm install --offline --frozen-lockfile` passes on the shared store.
- `greenbelay check 'pnpm store prune'` fires nothing. The refusal is a greenbelay rule, which lives in the greenbelay repository, outside this ticket's repos: moved there as greenbelay t79 (greenbelay#575), with its test and graduation to `deny`. decided-by: agent (ADR-0080).
