---
status: approved
ticket: greenrack:follow-ups/f462-use-container-below-mount-test
branch: prog/follow-ups/f462-use-container-below-mount-test
repos: greenrack
adrs: none
---

# A browser test that `useContainerBelow` measures at mount

## Goal

A test fails when the mount measurement of `useContainerBelow` (greenrack#396) is removed, and passes with it.

## Phases

1. `packages/ui/src/hooks/useContainerBelow.stories.tsx`: a test-only story mounts the hook on a 400px element (below `sm`). A second ResizeObserver, registered after the hook's, reads the committed `below` when the observer first reports: it must already be true. The play function then widens the element to 800px and waits for `below` false.

## Verification

- Story passes on this branch; with the hook from before greenrack#396 (`git show 3561d20a7^1:packages/ui/src/hooks/useContainerBelow.ts`, written over that file) it fails: `expected 'false' to be 'true'`.
- `pnpm exec vitest run --project=storybook packages/ui/src/hooks/useContainerBelow.stories.tsx`: 1 passed, 9 runs in a row.

## Code review

react

## Browser check

none: a test-only story (`!dev`, `!autodocs`); no rendered surface ships.
