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

1. `useContainerBelow.stories.tsx`: the probe logs each committed `below` from a layout effect and the observer's first report into a `data-log` attribute; the play function waits for the report, then asserts a `below:true` commit precedes it.

## Verification

- Story passes; with the pre-#396 hook it fails (`expected 'below:false' to contain 'below:true'`).

## Code review

react

## Browser check

none: a test-only story.
