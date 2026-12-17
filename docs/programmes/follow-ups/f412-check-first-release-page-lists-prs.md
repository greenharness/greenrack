+++
type = "task"
mode = "afk"
status = "open"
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
