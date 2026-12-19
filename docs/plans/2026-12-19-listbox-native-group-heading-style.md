---
status: active
ticket: greenrack:follow-ups/f441-listbox-native-group-heading-style
branch: prog/follow-ups/f441-listbox-native-group-heading-style
repos: greenrack
adrs: none
---

# Give the native Listbox group heading its own style

## Goal

f441 (programme follow-ups): the native `Listbox.Group` heading reuses the
muted, centred empty-message style (`sheetStyles.empty`), so a heading and an
empty message look alike on a device. The ticket's answer: the native heading
takes a style from tokens that matches the web heading, or the ticket records
why the shared style stays.

The web heading (`styles.css.ts` `groupLabel`) is a small muted label, left
aligned, with `fontSizeXs`, `textMuted` and `xs`/`md` padding. The native
heading should use the same tokens, so both platforms read one way.

## Scope

- `packages/ui/src/components/Listbox/native.css.ts`: add a `groupLabel` style
  built from the same tokens as the web `groupLabel` (`fontSizeXs`,
  `fontFamily`, `textMuted`, `xs`/`md` padding), left aligned, no centring and
  no flex column.
- `packages/ui/src/components/Listbox/Listbox.native.tsx`: `Group` renders its
  heading with `sheetStyles.groupLabel` instead of `sheetStyles.empty`.
- No change to `Empty`, to the web Listbox, or to tokens.

## Phases

1. Add `groupLabel` to `native.css.ts` and use it in `Group`.
2. Check on the iOS simulator in light and dark that a group heading and an
   empty message no longer look alike; record the observation in the Outcome.

## Verification

- `pnpm --filter @greenharness/greenrack-ui test` (or the Listbox tests)
  passes, and `pnpm -r typecheck`/lint stays green for the package.
- Grep-free check: `Group` no longer references `sheetStyles.empty`
  (LSP findReferences on `sheetStyles.empty` shows only `Empty`).
- iOS simulator: a Listbox with a group heading and an empty message, light
  and dark; the heading is left aligned, smaller and muted, and the empty
  message stays centred with its own padding.

## Non-goals

- No new token; `fontSizeXs` and `textMuted` already exist.
- No change to the web heading or to `Empty`.

## Decision log

- The web and native headings share token values; a shared style module was
  not created, since the native sheet already has its own `native.css.ts`.
