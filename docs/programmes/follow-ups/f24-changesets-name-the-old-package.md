+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Older changesets name `@duro-app/*`, the package is `@greenharness/greenrack-ui`

## Question

About 22 changesets in `.changeset/` still name `@duro-app/ui` (for example `avatar-svg-prop.md`, `color-picker.md`), while `packages/ui` is `@greenharness/greenrack-ui`. Noticed in f21. Does `changeset status` on main fail or drop them, and if so what rename makes the next release correct?

## Look at

- `.changeset/*.md` front matter against the `name` of each package.
- `changeset status` on a worktree of origin/main.

## Answer looks like

A greenrack PR that renames the stale names (or records why they are harmless), with `changeset status` clean before the next release.

## Resolution

gist: The stale `@duro-app/*` names stay: nothing reads `.changeset/`, and the rename allowlist declares it history.

`@changesets/cli` is not a dependency anywhere (`package.json`, the packages and `pnpm-lock.yaml` name none), `.changeset/` has no `config.json`, and no script or workflow under `.github/` reads it, so there is no `changeset status` to fail or drop the 22 files. The folder is a hand-kept pile of release notes. `scripts/rename-allowlist.txt` lists `.changeset/` among the history that is never edited (ADR-0075, ADR-0076), and `scripts/check-rename-allowlist.sh` excludes it. Renaming would rewrite that history and gain nothing. The 22 files name `@duro-app/{ui,tokens,cli,diagrams,eslint-config,eslint-plugin,ui-email}`, each the old name of `@greenharness/greenrack-*`. If a changesets tool is adopted later, rename them then (`@duro-app/ui` to `@greenharness/greenrack-ui`, the rest `@duro-app/<x>` to `@greenharness/greenrack-<x>`) in the same change.
