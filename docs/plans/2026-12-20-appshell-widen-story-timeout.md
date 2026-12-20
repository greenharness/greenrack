---
status: approved
ticket: greenrack:follow-ups/f425-appshell-widen-exit-story-times-out-in-ci
branch: prog/follow-ups/f425-appshell-widen-exit-story-times-out-in-ci
repos: greenrack
adrs: none
---

# Make the container-width hook know its width before the observer reports

## Goal

`DrawerExitCompleteWiden` passes in CI on repeated runs, because the shell closes its drawer when widened.

## Findings

- A longer timeout is ruled out: greenrack#357 gave the `waitFor` 5 s and CI waited 5029 ms and still saw 0 calls. In CI run 50524454884 (PR 376) the story fails at 1031 ms with `expected "onDrawerExitComplete" to be called 1 times, but got 0 times`, so the callback is not called at all.
- The callback fires in `useExitComplete` when the drawer's `open` goes false. AppShell closes it in an effect on `narrow` (`useContainerBelow`) that runs only when `narrow` changes. `narrow` starts `false` and turns `true` at the observer's first report, which comes with a frame. If the width changes to wide before that report, the observer reports wide, `narrow` stays `false`, the effect never runs and the drawer stays open.
- That race is unproven in CI (not reproduced locally in any run, by #357 or here). It is the one path found by which the callback is never called.

## Phases

1. `useContainerBelow` measures the element in its effect as well (bounding width less padding and borders; the observer corrects a one-frame difference near the breakpoint), so `below` is right at mount and does not wait for the observer's first frame.

## Verification

`pnpm exec vitest run --project=storybook` on the AppShell, TableOfContents and Grid stories, twice: 66 pass. Those runs pass with or without the change (the race never reproduced locally), so they prove nothing about the Goal. Pending, not done: the Storybook Tests job on this PR and on `main`, over several runs. No test fails without the change; a browser test of the hook at mount is in the ticket session leftovers, for the fold to file.

## Browser check

none: no new surface; a hook measures at mount, and the Storybook Tests browser project (AppShell, TableOfContents, Grid) ran it in Chromium.
