---
ticket: greenrack:follow-ups/f516-examples-native-typecheck-against-own-deps
status: in-progress
---

# Typecheck examples/native against its own dependencies

## Goal

`tsc -p examples/native/tsconfig.json`, resolving react, expo and react-native from the example's own frozen install, passes on main and runs in CI.

## Steps

1. tsconfig: add `moduleSuffixes: [".native", ""]` and `noEmit` so `packages/ui` sources resolve to their native files.
2. Pin the example's `@types/react` to `19.2.14` (was `~19.2.14`, locked to 19.2.18): `packages/ui` is read through the workspace's 19.2.14, and two copies make `Ref` types unrelated.
3. Root script `typecheck:native:example` and a CI step after `typecheck:native`.

## Verification

`pnpm native:install && pnpm typecheck:native:example` exits 0.

Actual: at this tree the command prints no output and exits 0. Before step 2 (with `moduleSuffixes`, `@types/react` 19.2.18) it failed with 5 `TS2322`/`TS2769` errors in `packages/ui` (`Ref<HTMLInputElement>` "Two different types with this name exist"); before step 1 it failed with 44 lines of errors.
