+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# greenrack's GitHub releases have empty notes

## Question

f407 (greenrack#333) found that `release.yaml` creates each GitHub release with `gh release create "$TAG" --verify-tag --title "$TAG" --notes ""`, so a release page lists the archives and nothing about what changed. Since f407 deleted `.changeset/`, the merged PR descriptions are the only record of what a release holds, and nothing links them from the release. Should the release carry notes, for example from `--generate-notes` (the merged PRs since the previous tag), and does that hold for a resumed or dispatched run of an existing tag?

## Look at

- `.github/workflows/release.yaml`, the `gh release create` step (line 256 on origin/main at filing) and the resume path above it that skips a release already holding `SHA256SUMS`.
- The `Release notes` line in `CLAUDE.md`'s Architecture section, which f407 corrected to say the notes are empty.
- f407's Resolution (`f407-changeset-policy-contradicts-claude-md.md`).

## Answer looks like

Either the release step generates notes (and CLAUDE.md's line says where they come from), with a dry run or a tag on a fork that shows a release page listing the merged PRs, or a recorded reason the notes stay empty.

## Resolution

gist: `gh release create` takes `--generate-notes`, so a release page lists the merged PRs since the previous tag; CLAUDE.md says so.

The first run of a tag creates the release with generated notes. A resumed or dispatched run finds the release (`gh release view`) and skips creation, so it keeps those notes; a dry run touches no release. The release page itself shows only on the next `v*` tag, since no dry run creates one: that is the check left open.

## Resolution

gist: `release.yaml` creates each GitHub release with `--generate-notes`, so its page lists the merged PRs since the previous tag; a resumed run keeps the notes of the first. CLAUDE.md's Release notes line says so (greenrack#344, merged `d502d93d`).

Evidence: `.github/workflows/release.yaml` line 256 on origin/main reads `gh release create "$TAG" --verify-tag --title "$TAG" --generate-notes`; PR #344 is `fix(release): generate GitHub release notes`, merged 2026-12-16. Still open: the release page itself is seen only on the next `v*` tag, since no dry run creates one.
