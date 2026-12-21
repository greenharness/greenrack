---
status: approved
ticket: greenrack:follow-ups/f494-use-container-below-story-probe-review-findings
branch: prog/follow-ups/f494-use-container-below-story-probe-review-findings
repos: greenrack
adrs: none
---

# Order-independent probe in the useContainerBelow mount story

## Goal

The mount story no longer writes a ref during render nor depends on React committing before the ResizeObserver's first delivery, and still fails on the hook before greenrack#396.

## Phases

1. `useContainerBelow.stories.tsx`: the probe is a bare hook consumer (no ref write at all). `MeasuresAtMount` swaps `window.ResizeObserver` for a stub that never reports, so `below` can only be true from the mount measurement, independent of scheduling. `FollowsResize` keeps the real observer and checks the 800px flip.

## Verification

- `pnpm exec vitest run --project=storybook packages/ui/src/hooks/useContainerBelow.stories.tsx`: both stories pass, run repeatedly; with the pre-#396 hook (`git show 3561d20a7^1:packages/ui/src/hooks/useContainerBelow.ts`) `MeasuresAtMount` fails.
- Observed: both stories passed in 4 consecutive runs; on the pre-#396 hook `MeasuresAtMount` failed with `expected 'false' to be 'true'`.

## Code review

react

## Browser check

none: a test-only story.
