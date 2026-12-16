+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The native `Text` test resets `isNative` without an `afterEach`

## Question

f406 (greenrack#334) pinned `Text`'s `title` behaviour on native in `text-native.test.ts`. The test sets `isNative` for its native case and resets it inline, with no `afterEach`. If an assertion fails before the reset line runs, `isNative` stays set for the tests after it in that file. Does a failing assertion leak the mock into later tests, and does moving the reset into an `afterEach` change any passing result?

## Look at

- `packages/ui/src/components/Text/text-native.test.ts`: where `isNative` is set and reset.
- The other native tests under `packages/ui/src` and whether any already restore a mock in an `afterEach`.

## Answer looks like

The reset runs in an `afterEach` (or the mock is restored in a `finally`), so a failing assertion cannot change the next test's platform. The suite still passes, and a deliberately failing assertion in the native case leaves the web case green.
