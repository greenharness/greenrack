---
status: done
branch: prog/follow-ups/f425-appshell-widen-exit-story-times-out-in-ci
ticket: greenrack:follow-ups/f425-appshell-widen-exit-story-times-out-in-ci
repos: [greenrack]
adrs: []
---

# The Widen exit story gets a longer wait

## Goal

`DrawerExitCompleteWiden` in `packages/ui/src/components/AppShell/AppShell.stories.tsx` fails in CI at the 1000 ms default of `waitFor` (1032 to 1045 ms, 0 calls) on most runs, and passes in a local browser. Its three steps run in turn: resize observer, collapse, exit animation. Give its `waitFor` a 5000 ms timeout.

## Non-goals

- No change to `AppShell` or to the other exit stories.
- No claim that the timeout is the whole cause: if CI still fails with 0 calls after it, the callback is not called on that runner, and the ticket stays open with that finding.

## Code review

- greenrack: none — one story timeout, no new behaviour

## Phases

- [x] Phase 1 — set `{timeout: 5000}` on the `waitFor` in `DrawerExitCompleteWiden` in `packages/ui/src/components/AppShell/AppShell.stories.tsx`, with a comment saying why.

## Verification

- Local: `pnpm exec vitest run --project=storybook packages/ui/src/components/AppShell -t 'Widen'` printed `Tests 1 passed | 44 skipped (45)` on the committed tree.

## Decision log

- 2026-12-19: no `## Review panel`: a one-line test change, so the plan lands without the panel.

## Implementation review

- implementation-review (opus): approve-with-changes, 3 findings (58k tokens, 24 s). Phase ticked and local result recorded (fixed); CI result lives in the PR checks; the comment cites 1032 ms only, where the plan says 1032 to 1045 ms (`deliberate: wording, after the review`: a code edit would change the tree).
