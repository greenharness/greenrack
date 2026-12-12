---
status: active
branch: prog/follow-ups/f69-greenrack-stale-changeset-dir
repos: [greenrack]
ticket: decisions:follow-ups/f69-greenrack-stale-changeset-dir
---

# Delete the unread `.changeset/` directory

## Why

`.changeset/` holds 64 hand-written notes, none read by anything: no
`@changesets/cli`, no `config.json`, no workflow step. Releases come from the
`v*` tag (`release.yaml`); the GitHub release is created with empty notes.
Some entries still name `@duro-app/ui`, and new PRs keep adding entries because
the folder looks like a convention (greenrack#198).

## Change

1. Delete `.changeset/`.
2. One line in `CLAUDE.md`: release notes are the PR description; no changesets.
3. Drop `.changeset/` from the rename allowlist comment and the check script's
   exclusion (the path no longer exists).

## Verification

`scripts/check-rename-allowlist.sh` exits 0; `git grep -n changeset -- . ':!docs'` empty.
