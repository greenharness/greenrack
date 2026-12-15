+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# `Text`'s `title` on React Native is not checked

## Question

f403 (greenrack#327) made `Text` forward `title` to its element on the web, so a `truncate`d line shows its full text on hover. Its usage note promises the prop only on the web. Nobody checked what `title` does on React Native: does `Text` there accept the prop without a warning, does the value reach a native view that ignores it, and is the usage note's "web only" promise true on native?

## Look at

- `Text` in `packages/ui/src/components/Text/`, the native file beside the web one, and how it spreads its forwarded keys.
- The `ForwardsTitle` story and its test, which assert the attribute on the web only.
- `Text`'s usage notes on `title`.

## Answer looks like

A read or a run on native: the forwarded props for a `Text` with `title` (no warning, no prop passed to a host that rejects it), and either a native test that pins the behaviour or a change to the usage note if the promise is wrong. No changeset needed unless the native output changes.

## Resolution

gist: `Text` drops `title` on native, because react-strict-dom 0.0.55 rejects it in dev and maps it to nothing.

Read on react-strict-dom 0.0.55 native: `title` is not in its `strictAttributeSet`, so `validateStrictProps` logs `[error] React Strict DOM: invalid prop "title"` in `__DEV__`, and `useNativeProps` picks named props only, so nothing reaches the host view. The "web only" promise held for the output but not for the dev log. `Text`'s `pickForwarded` now drops `title` when `isNative`; the usage note says so; `text-native.test.ts` pins both sides (web forwards on span, p and div; native drops it and keeps `id`). No changeset: this repo has none.
