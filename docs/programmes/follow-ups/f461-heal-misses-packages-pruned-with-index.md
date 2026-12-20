+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The store heal misses a package pruned together with its index

## Question

`scripts/pnpm-store-heal.mjs` finds indexed packages whose file is missing and re-adds them. A package that `pnpm store prune` removed together with its index is not indexed, so the script does not see it. f455's Resolution says the script restores "any others", but its plan (`docs/plans/2026-12-20-pnpm-store-heal.md`) and the session's final answer say a pruned-with-index package needs `pnpm fetch`. The claim and the behaviour disagree. Filed from f455's leftovers.

## Look at

- `scripts/pnpm-store-heal.mjs`: how it enumerates the index, and what it does for a package with no index entry.
- `docs/plans/2026-12-20-pnpm-store-heal.md`, the section on scratch-store runs after a prune.
- Whether the script can run `pnpm fetch` (or `pnpm store add`) for the lockfile's packages that have no index entry, so one command covers both states.

## Answer looks like

After a prune that removes a package with its index, `node scripts/pnpm-store-heal.mjs` restores it, and `pnpm install --offline --frozen-lockfile` passes in a scratch store. The index-present case still behaves as today. The script's header and the plan say what it covers.

## Resolution

gist: `pnpm-store-heal.mjs` also runs `pnpm fetch --offline` (the lockfile check), and its repair run an online `pnpm fetch`, so a package pruned with its index is restored too.

In a scratch store, after deleting esbuild@0.25.12's index and files, `--check` exited 1, the repair run printed `repaired`, and `pnpm install --offline --frozen-lockfile` passed. The header and the f455 plan say what the script covers.
