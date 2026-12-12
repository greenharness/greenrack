---
status: done
branch: prog/follow-ups/f31-native-text-scales-once-on-device-proof
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f31-native-text-scales-once-on-device-proof
---

# Prove native text scales once: simulator capture and a mocked-scale check

## Goal

f28 (#287) made native text scale once through px typography tokens and left two checks open. Run f29's probe (rows A–F) on the iOS simulator at large, accessibility-medium and accessibility-extra-large against current main, read the line boxes of rows C, D and F (expected 20, 32 and 44 points per line times the scale once), and add a react-strict-dom `resolveStyle`-level check at a mocked scale if one runs under the repo's test runner. Record the numbers, or the failure, in the ticket's Resolution.

## Non-goals

No change to library code unless the capture fails; a failure is recorded with its numbers and held. Android and other devices (f26).

## Code review

- greenrack: none — docs and evidence only; the one TypeScript file is a kept probe saved as .txt and never compiled (a lang:typescript pass found only style nits on it)

## Verification

- Probe on the simulator at three text sizes, `onLayout` heights read; screenshots kept in `docs/programmes/follow-ups/assets/`.
- The mocked-scale check passes under the package's test command, or the Resolution says why it cannot run.

## Phases

- [x] Phase 1 — assets (probe source, screenshots, numbers), optional test, ticket Resolution
