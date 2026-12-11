---
status: done
branch: prog/follow-ups/f25-ordered-list-text-scales-once-on-device
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f25-ordered-list-text-scales-once-on-device
---

# OrderedList number cell follows the doubled text scale

## Goal

The simulator shows native text scaling twice (react-strict-dom `rem` carries the font scale and RN `Text` scales again), so the number cell is `listMarkerW` times fontScale squared.

## Non-goals

The web cell; disabling font scaling; other components.

## Code review

- greenrack: lang:typescript

## Verification

- `pnpm vitest run --project=unit packages/ui/test/ordered-list-native.test.ts`: cells 26, 58.5 and 104 at scales 1, 1.5 and 2.
- Simulator (iPhone 17 Pro, `examples/native`, accessibility-medium) after the fix: "10." has a gap before its text and aligns with "9." (`docs/programmes/follow-ups/assets/f25-after-accessibility-medium.png`).
- `pnpm typecheck:native` and eslint exit 0.

## Phases

- [x] Phase 1 — `packages/ui/src/components/OrderedList/OrderedList.tsx`, `packages/ui/test/ordered-list-native.test.ts`, `.changeset/ordered-list-marker-font-scale.md` (reworded; unreleased)
