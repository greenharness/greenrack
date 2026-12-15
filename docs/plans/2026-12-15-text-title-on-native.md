---
ticket: greenrack:follow-ups/f406-text-title-on-native-unchecked
status: approved
---

# `Text`'s `title` on React Native

## Goal

`Text` forwards `title` (f403) for a web hover hint. Read on react-strict-dom
0.0.55 native: `title` is not in its `strictAttributeSet`, so in `__DEV__`
`validateStrictProps` calls `console.error('[error] React Strict DOM: invalid
prop "title"')`, and `useNativeProps` then picks named props and drops it.
So the usage note's "web only" is true of the output but not of the dev log.

## Steps

1. `Text.tsx`: `pickForwarded` drops `title` when `isNative` (`../../platform`),
   so native never hands RSD a prop it rejects.
2. `Text.meta.ts`: say native drops `title` (no hover on touch) and why.
3. `text-native.test.ts`: with `isNative` mocked true, `title` is absent and
   `id`/aria still forward; with it false, `title` forwards on span, p, div.

## Verification

`pnpm --filter @greenharness/greenrack-ui test text-native`, typecheck, lint.
No changeset: this repo has none (CLAUDE.md); native output changes only by
no longer logging an error.

## Code review

react
