+++
type = "task"
mode = "afk"
status = "open"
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
