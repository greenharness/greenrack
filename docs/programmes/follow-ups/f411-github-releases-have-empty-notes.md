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

gist: `gh release create` takes `--generate-notes`, so a release page lists the merged PRs since the previous tag; CLAUDE.md says so.

The first run of a tag creates the release with generated notes. A resumed or dispatched run finds the release (`gh release view`) and skips creation, so it keeps those notes; a dry run touches no release. The release page itself shows only on the next `v*` tag, since no dry run creates one: that is the check left open.

## Resolution

gist: `release.yaml` creates each GitHub release with `--generate-notes`, so its page lists the merged PRs since the previous tag; CLAUDE.md's release-notes line says so.

Checked on origin/main: `release.yaml:256` is `gh release create "$TAG" --verify-tag --title "$TAG" --generate-notes`, behind the resume path that finds an existing release with `gh release view` and skips creation, so a resumed or dispatched run keeps the first run's notes. CLAUDE.md's Architecture line now says the notes are generated. greenrack#344 merged as `d502d93d`, all nine checks passed.

Open check: no dry run creates a release, so the release page has not been seen. At the next `v*` tag, open the release page and confirm it lists the merged PRs.

decided-by: agent (greenrack#344); reopen: set status = "open" in docs/programmes/follow-ups/f411-github-releases-have-empty-notes.md
