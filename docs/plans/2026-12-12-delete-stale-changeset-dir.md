---
status: active
branch: prog/follow-ups/f69-greenrack-stale-changeset-dir
repos: [greenrack]
ticket: decisions:follow-ups/f69-greenrack-stale-changeset-dir
plan-id: p-01M9M2W6YSPM8QE4RANH8HHE6W
---

# Delete the unread `.changeset/` directory

## Review panel

none — approve if deleting the unread `.changeset/` and a one-line CLAUDE.md convention is the whole fix.

📍 greenrack · 1 phase · next: implement. Panel: backend (sonnet).

**Verdicts:** 1 approve-with-changes → approve; 4 accepted; remove 0, merge 0.

## Why

`.changeset/` holds 64 hand-written notes, none read by anything: no
`@changesets/cli`, no `config.json`, no workflow step. Releases come from the
`v*` tag (`release.yaml`); the GitHub release is created with empty notes.
Some entries still name `@duro-app/ui`, and new PRs keep adding entries because
the folder looks like a convention (greenrack#198).

## Change

1. Delete `.changeset/`.
2. One line in `CLAUDE.md`: release notes are the PR description; no changesets.
3. Drop `.changeset/` from `scripts/rename-allowlist.txt` and the check script's
   exclusion (the path no longer exists).

## Verification

The `tag-release` skill text is read for `.changeset` and any use is recorded (checked: none); `scripts/check-rename-allowlist.sh` exits 0 (expected 0); `ls .changeset` fails with "No such file"; `git grep -n changeset -- . ':!docs'` prints only the new `CLAUDE.md` line (expected one match, no other file).

## Phases

### Phase 1: delete and document (`.changeset/`)

- **Delete** `.changeset/` (64 notes, nothing reads them).
- **Document** the convention in `CLAUDE.md`.
- **Drop** the path from `scripts/rename-allowlist.txt` and the `':!.changeset'` exclusion in `scripts/check-rename-allowlist.sh`.

## Non-goals

No changesets tooling; no release-notes generator.

## Code review

- greenrack: none — Markdown plus a one-line deletion in a shell script, which the allowlist check itself runs



## Full reviews (reference)

backend: round 1 approve-with-changes (4 findings, all applied); round 2 approve.
<!-- panel: repos=greenrack reviewers=backend body-sha=809f4cc69cd7 -->
