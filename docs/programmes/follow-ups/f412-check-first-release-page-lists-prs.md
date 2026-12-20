+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Check that the first release page after f411 lists the merged PRs

## Question

f411 (greenrack#344) made `release.yaml` create each GitHub release with `--generate-notes`. No dry run creates a release, so the page was never seen. After the next `v*` tag, does the release page list the PRs merged since the previous release?

## Look at

- The release page of the first `v*` tag cut after greenrack#344 (`gh release view <tag>`).
- `.github/workflows/release.yaml`, the `gh release create` step.

## Answer looks like

The release body lists the merged PRs since the previous tag, recorded in the Resolution with the tag. If it is empty or wrong, file the fix as a ticket here. The ticket stays open until that tag exists.

## Resolution

The first `v*` tag after greenrack#344 (merge `d502d93da`) is v7.21.0. Its release page (`gh release view v7.21.0`) has the body `## What's Changed`, then one line per merged PR since v7.20.0 (#310 through #356, #344 among them, each with its author and link), and a `Full Changelog` compare link `v7.20.0...v7.21.0`. v7.22.0 is generated the same way. Nothing to fix.

decided-by: agent (ADR-0080)
