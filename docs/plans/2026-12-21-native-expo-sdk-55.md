---
status: done
ticket: greenrack:follow-ups/f514-examples-native-expo-sdk-55-drops-tar
branch: prog/follow-ups/f514-examples-native-expo-sdk-55-drops-tar
repos: greenrack
adrs: none
---

# Move examples/native to Expo SDK 55

## Goal

`examples/native` runs on Expo SDK 55, whose `@expo/cli` has no `tar`, so the f468 patch, its `patchedDependencies` entry and the `tar` override go.

## Phases

1. `expo@55.0.32` plus `expo install --fix` versions, `--ignore-workspace` lockfile regenerated; delete `patches/@expo__cli@54.0.22.patch`; drop `patchedDependencies` and `tar@<8.0.2`.

## Verification

- `pnpm native:install` (frozen) passes; the lockfile holds no `tar` package.
- `pnpm native:export` builds ios and android and `check-native-bundle` passes.
- `CI=1 npx expo prebuild --platform ios --no-install` finishes unpatched.
- Observed: frozen install exit 0, lockfile has `@expo/cli@55.0.37`, `multitars@1.0.6` and no `tar` package; `native:export` exit 0 (ios 3257 modules, android 3286, one copy each of react-strict-dom, react, react-native, react-native-svg, reanimated); unpatched `expo prebuild` printed `Finished prebuild`.
- `pnpm typecheck:native` checks `packages/ui` against its own devDependencies, so this change does not affect it; not a check of this diff.

## Code review

none — dependency and lockfile change only.

## Browser check

none: a native example; no web UI changes.

## Implementation review

- implementation-review: approve-with-changes. Fixed: Verification now records one result per check, typecheck marked not affected. Deliberate: `expo install --fix` lowers reanimated to 4.2.1 and worklets to 0.7.4 because SDK 55 pins them; peer ranges of `packages/ui` still match. Deliberate: f502's closure is left to the drive fold (a ticket session touches no other ticket).
