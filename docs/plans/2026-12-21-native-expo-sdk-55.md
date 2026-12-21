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
- `pnpm typecheck:native` passes.
- Observed: all four pass (react-native 0.83.10, react 19.2.0, `@expo/cli` 55.0.37).

## Code review

none — dependency and lockfile change only.

## Browser check

none: a native example; no web UI changes.
