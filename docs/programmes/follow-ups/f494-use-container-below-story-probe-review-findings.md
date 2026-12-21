+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The `useContainerBelow` mount story carries two unfixed review findings

## Question

f462's implementation review (greenrack#410) left two findings on `packages/ui/src/hooks/useContainerBelow.stories.tsx` unfixed. First, the story's probe writes its ref during render; the review asked for the write in a layout effect. Second, the test depends on React committing the mount re-render before the ResizeObserver's first delivery. It passed 9 runs in a row locally, but nothing rules out a flake under load. Does moving the ref write into a layout effect keep the test passing and failing on the hook before greenrack#396? Can the probe read `below` without depending on that scheduling order, for example by waiting for the committed value after the first report rather than reading it in the same callback?

## Look at

- `packages/ui/src/hooks/useContainerBelow.stories.tsx` and `docs/plans/2026-12-20-use-container-below-mount-test.md`.
- The hook before greenrack#396: `git show 3561d20a7^1:packages/ui/src/hooks/useContainerBelow.ts`.

## Answer looks like

The story with its ref written in a layout effect, passing on origin/main and still failing on the old hook (shown in the PR). If the ordering dependency cannot be removed without losing the red proof, the ticket says why and closes with the story kept as is.

## Resolution

gist: the mount story stubs ResizeObserver so the check no longer depends on React-vs-observer ordering, and the probe writes no ref.

`MeasuresAtMount` swaps in a ResizeObserver that never reports, so `below` can only turn true from the mount measurement; `FollowsResize` keeps the real observer for the widening. Passes 4 runs in a row; fails on the pre-greenrack#396 hook (`expected 'false' to be 'true'`).
