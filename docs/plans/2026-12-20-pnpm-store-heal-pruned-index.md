---
status: approved
ticket: greenrack:follow-ups/f461-heal-misses-packages-pruned-with-index
branch: prog/follow-ups/f461-heal-misses-packages-pruned-with-index
repos: greenrack
adrs: none
---

# The store heal restores a package pruned with its index

## Goal

After `pnpm store prune` removes a package together with its index, `node scripts/pnpm-store-heal.mjs` restores it and `pnpm install --offline --frozen-lockfile` passes in a scratch store; the index-present case behaves as before.

## Findings

- `pnpm fetch --offline` fails with ERR_PNPM_NO_OFFLINE_TARBALL on a lockfile package missing from the store, whatever the index holds, so it detects both states; an online `pnpm fetch` restores it.

## Phases

1. After the index scan, the script runs `pnpm fetch --offline` in the repository root (`--check` exits 1 if it fails); the repair run adds indexed packages with `pnpm store add`, then runs `pnpm fetch` when the lockfile check failed. Header and the f455 plan say what it covers.

## Verification

Scratch store (`npm_config_store_dir`), `pnpm fetch`, then delete esbuild@0.25.12's index and files: `--check` exits 1; the repair run prints `repaired`; `--check` exits 0; `CI=true pnpm install --offline --frozen-lockfile --ignore-scripts` passes.

## Result

Ran as above: check=1, repaired, check=0, install done (908 packages). Index-present case (one indexed file deleted): check=1, repaired, check=1→0 as before. Review fixes: a `pnpm fetch --offline` failure other than ERR_PNPM_NO_OFFLINE_TARBALL now throws with its output.
