+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Inline `rem` lineHeight scales once: find out why before f28 divides the scale

## Question

f29 measured that a `lineHeight` written inline as `'2rem'` on a `fontSize: 16` text box scales once on iOS (32 pt at scale 1, 57.3 pt at 1.786, 84.7 pt at 2.643), while the `rem` `lineHeight` tokens `lineHeight3` and `lineHeight7` scale twice. Why does the inline `rem` value resolve once, and does every inline `rem` `lineHeight` behave the same way?

## Look at

- The Resolution of f29 (greenrack#284), rows C, D and E of its table, and the cause it leaves as a hypothesis (react-strict-dom resolving an inline `rem` at the root size on that path).
- The Resolution of f28 (the root fix that divides the scale out of `fontSize` and `lineHeight`): this answer decides whether that fix must treat inline `rem` values differently.
- How react-strict-dom resolves `rem` in `css.create` against `css.defineVars` (the token path) and in an inline style, in the version the repository installs.

## Answer looks like

A measured line box at font scales 1, 1.786 and 2.643 for an inline `rem` `lineHeight`, and for `lineHeight1`, `lineHeight2`, `lineHeight4`, `lineHeight5`, `lineHeight6`, `lineHeight8` and `lineHeight9` from `typography.css.ts` (every token f29 did not measure). Then one of: the cause, with the code path that resolves it, or a plain statement that it is not known. The result is recorded in the Resolution, and f28's fix must not shrink an inline `rem` value that was never scaled by react-strict-dom.

## Resolution

gist: An inline `rem` `lineHeight` is not resolved as `rem` at all: a raw style object skips `css.create`, so react-strict-dom reads the string as a unitless multiplier of `fontSize` (`parseFloat('2rem') * fontSize`) and React Native scales the number once. Not every inline value behaves like it: a `css.create` `rem` scales twice like the tokens. f28 must divide the scale out of `css.create`/token `rem` only.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f30-inline-rem-line-height-scales-once.md

### Method

react-strict-dom 0.0.55 on React Native 0.81.5, `examples/native` served by Metro on its own iOS 26.5 simulator (iPhone 17 Pro, created for the run, deleted after), system text size `large` (font scale 1), accessibility-medium (1.786) and accessibility-extra-large (2.643). The probe (`assets/f30-inline-rem-probe.tsx.txt`, not committed to the app) renders one line "Ag" per setup and logs its `onLayout` height with the font scale read at layout time. The raw numbers are `assets/f30-line-box-heights.txt`. The app had to be pointed at the run's Metro with `defaults write <bundle id> RCT_jsLocation localhost:8082`, because it opens `localhost:8081` otherwise.

### Line box heights (points)

| Setup                                              | 1.0 | 1.786 | 2.643 | Reading                        |
| -------------------------------------------------- | --- | ----- | ----- | ------------------------------ |
| `lineHeight1` (1rem = 16), `fontSize: 16` px       | 16  | 51.3  | 112   | 16 x scale squared: twice      |
| `lineHeight2` (20)                                 | 20  | 64    | 140   | twice                          |
| `lineHeight3` (20)                                 | 20  | 64    | 140   | twice                          |
| `lineHeight4` (24)                                 | 24  | 76.7  | 167.7 | twice                          |
| `lineHeight5` (24)                                 | 24  | 76.7  | 167.7 | twice                          |
| `lineHeight6` (28)                                 | 28  | 89.3  | 195.7 | twice                          |
| `lineHeight7` (32)                                 | 32  | 102.3 | 223.7 | twice                          |
| `lineHeight8` (36)                                 | 36  | 115   | 251.7 | twice                          |
| `lineHeight9` (44)                                 | 44  | 140.7 | 307.7 | twice                          |
| `css.create` `lineHeight: '2rem'`, `fontSize: 16`  | 32  | 102.3 | 223.7 | twice                          |
| `css.create` `lineHeight: '2rem'`, `fontSize: 20`  | 32  | 102.3 | 223.7 | twice, whatever the `fontSize` |
| inline object `lineHeight: '2rem'`, `fontSize: 16` | 32  | 57.3  | 84.7  | once                           |
| inline `'1.25rem'`, `fontSize: 16`                 | 20  | 36    | 53    | once (20 x scale)              |
| inline `'2rem'`, `fontSize: 20`                    | 40  | 71.7  | 106   | 2 x 20 x scale                 |
| inline `'1.25rem'`, `fontSize: 24`                 | 30  | 53.7  | 79.3  | 1.25 x 24 x scale              |
| inline `'1.5'` (unitless), `fontSize: 20`          | 30  | 53.7  | 79.3  | same as the two rows above     |
| inline `'32px'`, `fontSize: 20`                    | 640 | 1143  | 1692  | 32 x 20 x scale                |
| inline number `32`, `fontSize: 20`                 | 32  | 57.3  | 84.7  | once (React Native)            |

### Cause

`css.create` runs `processStyle` (`dist/native/index.js`, `CSSLengthUnitValue.parse`), which turns `'2rem'` into a `CSSLengthUnitValue`; `resolveStyle` then resolves it as `fontScale * 16 * value` and React Native scales that number again: twice. A style object written inline never goes through `css.create`, so the string stays a string. `resolveUnitlessLineHeight` (line 2233, called at 2360 for a text style) treats every string `lineHeight` as a unitless multiplier: `parseFloat(lineHeight) * fontSize` (16 when `fontSize` is not a number). `'2rem'` is read as 2, so it gives 2 x `fontSize`; with `fontSize: 16` that equals 32 by coincidence, which is why f29's row E looked like a `rem` resolved at the root size. The `fontSize: 20` and `'32px'` rows (40 and 640) rule that reading out. It is a quirk of react-strict-dom 0.0.55, not a `rem` resolution, and the result is then scaled once by React Native.

### What f28 must do

- Divide the scale out of `rem` values that come from `css.create` and `css.defineVars` (every `lineHeight1`..`lineHeight9`, `css.create` `rem` `lineHeight`s): all of them double.
- Do not touch an inline raw string `lineHeight`: it was never a `rem`, and its value is `parseFloat * fontSize`. Dividing by the scale would shrink it below design. The repository writes none (components use tokens); if f28 adds a lint, it should ask for tokens rather than an inline `rem`.
- Its verification can reuse this probe: after the fix every token row should read its px value times the scale once (for `lineHeight9`: 44, 78.6, 116.3).

### Not measured

Android; one device only; inline `em` and other units (they take the same `parseFloat` path, so `'1.5em'` should read 1.5 x `fontSize`, unmeasured); react-strict-dom versions other than 0.0.55 (the path may change upstream; the `holds-until` line from f25 applies).
