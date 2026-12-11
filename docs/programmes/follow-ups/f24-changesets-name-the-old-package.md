+++
type = "task"
mode = "afk"
status = "open"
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
