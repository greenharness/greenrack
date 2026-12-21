+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Move `examples/native` to an Expo SDK whose `@expo/cli` has no `tar`

## Question

`examples/native` is on Expo SDK 54 (`expo` 54.0.32, `react-native` 0.81.5). Its `@expo/cli` depends on tar 7, so f468 (greenrack#416) patches `@expo/cli@54.0.22` to extract with the tar 8 override. f502 found that no 54.x release moves to tar 8 (54.0.28, the `sdk-54` tag, is still on `^7.5.2`). From 55.0.37 on (also 56.1.27, 57.0.35, 58.1.26 `latest`, 59.0.5 `next`), `@expo/cli` has no `tar` dependency and uses `multitars`. Can `examples/native` move to SDK 55 or later and drop the patch?

## Look at

- `examples/native/package.json`: `expo`, `react-native` and the Expo packages pinned with them, the `tar@<8.0.2` override and `patchedDependencies`.
- `examples/native/patches/@expo__cli@54.0.22.patch` and its lockfile hash.
- The Expo SDK 55+ upgrade notes, for the `react-native` version and the breaking changes that affect the example app.

## Answer looks like

A PR that upgrades `examples/native` to SDK 55 or later with `npx expo install --fix`, then removes the patch, its `patchedDependencies` entry and its lockfile hash. It drops the tar override if nothing else in the tree still resolves tar 7, and otherwise keeps it. Evidence: the 3 MB extract check of f468 (or `CI=1 npx expo prebuild --platform ios --no-install` from a fresh frozen install) passes unpatched, and `pnpm native:export` still builds both bundles. Closing this ticket closes f502, which it resolves.

## Resolution

gist: `examples/native` is on Expo SDK 55 (expo 55.0.32, react-native 0.83.10, react 19.2.0, `@expo/cli` 55.0.37); the `@expo/cli` patch, its `patchedDependencies` entry and the `tar` override are gone, and the lockfile holds no `tar`.

Frozen install, `pnpm native:export` (both bundles plus `check-native-bundle`), unpatched `expo prebuild --platform ios --no-install` and `pnpm typecheck:native` pass. The 3 MB extract check was not needed: `@expo/cli` 55 does not extract with tar. Closing this resolves f502. decided-by: agent (ADR-0080)
