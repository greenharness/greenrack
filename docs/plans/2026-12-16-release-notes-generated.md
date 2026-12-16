---
ticket: greenrack:follow-ups/f411-github-releases-have-empty-notes
status: done
---

# GitHub releases carry generated notes

## Goal

A release page lists the merged PRs since the previous tag, so the PR
descriptions are linked from it.

## Plan

1. `release.yaml`: `gh release create ... --generate-notes` replaces `--notes ""`.
2. `CLAUDE.md` release-notes line says the notes are generated from the merged PRs.
3. Resume path: unchanged. `gh release view` finds the existing release and
   skips creation, so a resumed or dispatched run of a tag keeps the notes made
   when it was first created; a dry run touches no release.

## Verification

- The workflow change is one flag; `greengate` ran 27 checks clean on the commit.
- Open: the release page itself shows only on the next `v*` tag (a dry run creates no release); open it then and confirm it lists the merged PRs since the previous release (`--generate-notes` takes "previous" from releases, not tags).
