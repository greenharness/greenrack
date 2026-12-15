+++
type = "task"
mode = "afk"
status = "open"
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
