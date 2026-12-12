+++
type = "task"
mode = "hitl"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Native text scales once on a device after f28: prove it with the screenshots and the unit check

## Question

f28 (greenrack#287) made native text scale once: the native typography tokens are px, OrderedList's cell and Textarea's cap follow `fontScale` linearly. Its Resolution left two checks open: the before and after screenshots at accessibility-medium and accessibility-extra-large, and a react-strict-dom `resolveStyle` unit check at a mocked scale. Does the merged fix give the line boxes and text widths f29 expected on the device (rows C, D and F of its table, read once per scale), and does a mocked scale reproduce them without a device?

## Look at

- The Resolution of f28 (greenrack#287) and its "Not captured" line.
- The "What f28 must do" section and the probe table of f29 (greenrack#284): after the fix, rows C, D and F should read 20, 32 and 44 points per line times the scale once (35.7, 57.2 and 78.6 at 1.786).
- `packages/tokens/src/tokens/typography.native.css.ts` and the `react-native` export condition, `packages/ui/src/hooks/useFontScale.native.ts` (and its web sibling `useFontScale.ts`), and the probe in `docs/programmes/follow-ups/assets/` that f29 used.

## Answer looks like

Before and after screenshots at accessibility-medium and accessibility-extra-large on the same device, with the line-box heights read for rows C, D and F. Then a `resolveStyle` check at a mocked scale that reproduces the device numbers, or a note that it does not. A device capture needs the person to run it, so this is HITL. Any step that fails is recorded with its numbers.

## Resolution

gist: Yes: on the iOS simulator main reads rows C, D and F at 20, 32 and 44 points per line times the font scale once (36/57.3/78.7 at 1.786, expected 35.7/57.2/78.6; 53/84.7/116.3 at 2.643); a `resolveStyle` unit check at a mocked scale was not added, the px token test is the no-device check.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f31-native-text-scales-once-on-device-proof.md

### Method

f29's probe (`assets/f31-line-box-probe.tsx.txt`, now logging each `onLayout` as `F31 <scale> <row> <height> <width>`, not committed to the app) on current main (f42fe62a, with f28), `examples/native` served by Metro on iPhone 17 Pro, iOS 26.5, installed dev build `app.duro.example.native`, system text size set with `xcrun simctl ui booted content_size`. Expo Go cannot load the app (its native modules differ: HostFunction exception on import). The probe row labels still read `rem` (f29's tokens); the tokens measured here are px. Heights from `assets/f31-line-box-heights.txt`; screenshots `assets/f31-after-large.png`, `f31-after-accessibility-medium.png`, `f31-after-accessibility-extra-large.png`.

### Line box heights (points), after f28

| Row | 1.0 | 1.786 | 2.643 | Expected (once) |
|---|---|---|---|---|
| A RN fs16 lh20 | 20 | 36.0 | 53.0 | 20 x scale |
| B `allowFontScaling={false}` | 20 | 20 | 20 | 20 |
| C `typeScale.fontSize3`/`lineHeight3` | 20 | 36.0 | 53.0 | 20 x scale = 20 / 35.7 / 52.9 |
| D `fontSize7`/`lineHeight7` | 32 | 57.3 | 84.7 | 32 x scale = 32 / 57.2 / 84.6 |
| E inline `2rem` `lineHeight` | 32 | 57.3 | 84.7 | unchanged (once) |
| F `Heading level={1}` | 44 | 157.3 = 2 x 78.7 | 349.0 = 3 x 116.3 | 44 x scale per line |

Before (f29): C 64.0 and 140.0, D 102.3 and 223.7, F 561.7 at 1.786. Row C now equals row A (the React Native control), so a token line height scales once. The "Ag" widths follow: C 17.3 / 30 / 44.3, D 29 / 51.3 / 75 (f29: 115 and 197 at 2.643 before).

### Heading

At 1.786 "Accessibility heading" breaks at the space: two lines, no mid-word break (f29: four lines, "Access" / "ibility"). At 2.643 "Accessibility" is still split mid-word ("Accessi" / "bility" / "heading", three lines of 116.3): the word at 36 x 2.643 = 95 pt bold is wider than the 386 pt box, so this is the text size alone, not doubling. A heading at the largest accessibility size needs its own wrap rule (`overflow-wrap`/shrink) if that is to read better; not filed, the scale is once as designed.

### The mocked-scale check

Not added. `react-strict-dom` is installed directly only by `examples/native` (a peer of ui and tokens), resolves `rem` inside its native build against `useWindowDimensions` (`fontScale * 16 * value`, dist/native/index.js:72, 83), and a node test would have to mock react-native under it. After f28 the typography tokens hold no `rem` for that path to scale, and `packages/tokens/test/typography-native.test.ts` already holds that (px values, `16 x rem`, no `rem` left); the device table above covers the scale itself. Skipped, not failed.

### Not measured

Android and other devices (f26); the scale 1.5 and 2 (f26); the `examples/native` index page heading (the probe's `Heading` was used); a `before` capture of this exact run (the before numbers are f29's, same device and probe).
