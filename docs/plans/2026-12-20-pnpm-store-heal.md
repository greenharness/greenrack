---
status: approved
ticket: greenrack:follow-ups/f455-pnpm-store-drops-lockfile-tarball
branch: prog/follow-ups/f455-pnpm-store-drops-lockfile-tarball
repos: greenrack
adrs: none
---

# Name what empties the shared pnpm store and give a one-step restore

## Goal

The step that removes store tarballs is named, and `pnpm install --offline` against the lockfile succeeds on this host.

## Findings

- Reproduced in a scratch store: `pnpm store prune` removes esbuild (files and index) while a registered project uses it. Prune deletes files whose link count is 1; esbuild's postinstall replaces `bin/esbuild` with the native binary, so the store copy is unlinked. msgpackr-extract does the same to `bin/download-prebuilds.js`.
- On the shared store, 4 index entries had a missing file: esbuild 0.25.12, 0.28.1, 0.28.2 and msgpackr-extract 3.0.3, 3.0.4 (not just the one f449 restored). The only prune on this host is a manual `pnpm store prune` (fish history); no hook, cron, launch agent, worktree-sweep or greenbelay step calls it.
- All five were restored with `pnpm store add`; a scan of 155569 indexed files finds none missing, and `pnpm install --offline --frozen-lockfile` passes.

## Phases

1. `scripts/pnpm-store-heal.mjs [--check]` finds indexed packages with a missing file and re-adds them; the header names the cause.

## Verification

Delete one indexed file by hand: `--check` exits 1, the repair run prints `repaired`, `--check` then exits 0. A package pruned with its index is restored by this script too, through `pnpm fetch` (f461).

## Result

Shared store, one file deleted by hand (esbuild 0.25.12 `bin/esbuild`): `--check` printed the package and exited 1; the repair run added it and printed `repaired`; `--check` then exited 0. Clean store: exit 0. An unreadable index file now prints its path and exits 1 under `--check`. Scratch-store runs after a prune find nothing, because prune also removes the package's index (so `pnpm fetch` is the repair there; the script covers the index-present, file-missing state seen on the shared store, and since f461 the pruned-with-index state too).
