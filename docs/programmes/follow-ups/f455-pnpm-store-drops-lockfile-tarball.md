+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The shared pnpm store lost a tarball the lockfile needs

## Question

`greengate land` failed its offline snapshot because `esbuild-0.25.12.tgz` was missing from the shared pnpm store, though the lockfile still pins it. Something on this host removes tarballs from the store. The fix f449 (greenrack#387) used was `pnpm store add esbuild@0.25.12`, which restores only that package. Found in f449.

## Look at

- The store path (`pnpm store path`) and the store's own pruning: `pnpm store prune` and any cron, hook or worktree-sweep step that calls it or removes store files.
- `worktree-sweep` and the greenbelay hooks, for anything that deletes from the store.
- Whether other tarballs the lockfiles pin are also missing, as a check on the whole store.

## Answer looks like

The step or tool that removes store tarballs is named, and it no longer removes a tarball a lockfile still pins. A `pnpm install --offline` against the current lockfile succeeds on this host.

## Resolution

gist: `pnpm store prune` removes them: it deletes store files with a link count of 1, and esbuild's (and msgpackr-extract's) postinstall replaces a file of its package, which unlinks the store copy; the five affected packages are restored and `scripts/pnpm-store-heal.mjs` restores any others.

- Reproduced in a scratch store: install, `pnpm store prune` ("Removed 1 package"), then `pnpm install --offline` fails with ERR_PNPM_NO_OFFLINE_TARBALL for esbuild.
- The only prune on this host is a manual `pnpm store prune` (fish history); no hook, cron, launch agent, worktree-sweep or greenbelay step runs it.
- The shared store lacked more than f449 saw: esbuild 0.25.12, 0.28.1, 0.28.2 and msgpackr-extract 3.0.3, 3.0.4. All re-added with `pnpm store add`; 0 of 155569 indexed files missing; `pnpm install --offline --frozen-lockfile` passes.
- `node scripts/pnpm-store-heal.mjs [--check]` finds and repairs such packages. Plan: `docs/plans/2026-12-20-pnpm-store-heal.md`.
- Not done here: nothing refuses a manual `pnpm store prune`; filed as a leftover (a greenbelay rule).
