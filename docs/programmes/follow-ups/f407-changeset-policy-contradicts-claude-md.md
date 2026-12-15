+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# CLAUDE.md says there is no `.changeset/`, but origin/main has one

## Question

greenrack's CLAUDE.md says "There is no `.changeset/` directory and nothing reads one, so a PR adds no changeset." origin/main has a `.changeset/` directory with eight files, and f403 (greenrack#327) shipped a `minor` changeset on that basis, while f402's Decision says "no changeset, as this repo has none". Does the release read `.changeset/`? Which is true, and should the changeset files stay, go, or be recorded as the release path?

## Look at

- The Architecture section of `CLAUDE.md` and `AGENTS.md` (the generated block).
- `.changeset/` on origin/main, and the files in it: which are unreleased and whether any release has consumed them.
- `release.yaml` and the release workflow: whether a `v*` tag reads changesets at all.
- The Resolutions of f402 and f404, which each state the changeset decision.

## Answer looks like

A recorded decision on the release path: either the changesets are read and CLAUDE.md is corrected to say so, or they are not read and the directory and its files go. The PR that records it names the source it checked.

## Resolution

gist: nothing reads `.changeset/`, so CLAUDE.md is right and the eight files are deleted; the release path is the `v*` tag.

Checked on origin/main: no `.changeset/config.json`, no `@changesets/*` in any package.json, no workflow, script or CHANGELOG naming changesets; `release.yaml` triggers on `v*` and sets versions from the tag. The eight files (including f403's `text-takes-title.md`) were never consumed by a release. `release.yaml` creates each GitHub release with empty notes (`--notes ""`), so the merged PR descriptions are the only record of what a release holds; adding `--generate-notes` is a release-workflow change past this ticket and is not filed. The unreleased semver intent from f403 (`minor` for `Text` `title`) goes to whoever cuts the next `v*` tag. CLAUDE.md's release-notes line is corrected to say so; its no-changeset claim was right.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f407-changeset-policy-contradicts-claude-md.md
