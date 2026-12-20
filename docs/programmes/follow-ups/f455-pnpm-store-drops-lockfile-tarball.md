+++
type = "task"
mode = "afk"
status = "open"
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
