---
status: active
branch: prog/follow-ups/f407-changeset-policy-contradicts-claude-md
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f407-changeset-policy-contradicts-claude-md
---

# One release path: the `v*` tag, no changesets

## Goal

CLAUDE.md says a PR adds no changeset; origin/main holds eight `.changeset/*.md` files. Checked: no `.changeset/config.json`, no `@changesets/*` dependency, no script or workflow that names changesets, no CHANGELOG; `release.yaml` runs on a `v*` tag and sets every version from it. Nothing reads the files, so CLAUDE.md is right and the files go.

## Phase 1

- Delete the eight `.changeset/*.md` files (their text lives in the merged PR descriptions).
- Close the ticket with the Resolution; Correct CLAUDE.md's release-notes sentence (releases carry empty notes; PR descriptions are the record).
