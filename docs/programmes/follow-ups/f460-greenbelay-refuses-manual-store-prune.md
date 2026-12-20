+++
type = "task"
mode = "afk"
status = "open"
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
