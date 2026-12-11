+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Native text scale: measure `lineHeight` and capture the screenshots f27 lacked

## Question

f27 found by reading react-strict-dom and the token files, with no on-device capture: the installed `examples/native` build launched blank because no Metro bundle was served. Does React Native scale a numeric `lineHeight` again on top of react-strict-dom's `rem` resolution, and does the `examples/native` heading break mid-word at accessibility-extra-large because of the doubled `fontSize`?

## Look at

- `examples/native` served through Metro on the iOS simulator, system text size at accessibility-medium and accessibility-extra-large.
- The four `rem` line heights `lineHeight1`..`lineHeight4` in `packages/tokens/src/tokens/typography.css.ts`.
- The Resolution of f27 (greenrack#281).

## Answer looks like

Screenshots in `docs/programmes/follow-ups/assets/` at both sizes, and a measured line box height against the `lineHeight` value at each scale. The Resolution says whether `lineHeight` is scaled once or twice, so f28's fix covers it or leaves it.

## Resolution

gist: Yes, both: a `rem` `lineHeight` from the typography tokens is scaled twice on iOS (`fontScale` squared), and the heading breaks mid-word at accessibility-medium (font scale 1.786) already. f28's root fix must cover `lineHeight`.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f29-native-line-height-and-scale-evidence.md

### Method

`examples/native` served by Metro on its own iOS 26.5 simulator (iPhone 17 Pro). A probe route (`assets/f29-line-height-probe.tsx.txt`, not committed to the app) renders one line of "Ag" in each setup and prints the `onLayout` height of its box. Measured at system text size `large` (font scale 1), accessibility-medium (1.786) and accessibility-extra-large (2.643). Screenshots: `assets/f29-probe-large.png`, `assets/f29-probe-accessibility-medium.png`, `assets/f29-probe-accessibility-extra-large.png`.

### Line box heights (points)

| Setup | 1.0 | 1.786 | 2.643 | Reading |
|---|---|---|---|---|
| A: React Native `Text`, `fontSize: 16`, `lineHeight: 20` | 20 | 36.0 | 53.0 | RN scales a numeric `lineHeight` once (20 × scale) |
| B: same, `allowFontScaling={false}` | 20 | 20 | 20 | no scaling |
| C: react-strict-dom, `typeScale.fontSize3` / `lineHeight3` (`1.25rem` = 20) | 20 | 64.0 | 140.0 | 20 × scale² (63.8, 139.7): twice |
| D: `typeScale.fontSize7` / `lineHeight7` (`2rem` = 32) | 32 | 102.3 | 223.7 | 32 × scale² (102.1, 223.5): twice |
| E: `lineHeight: '2rem'` written inline, `fontSize: 16` | 32 | 57.3 | 84.7 | 32 × scale: once (see below) |
| F: `Heading level={1}` | 44 | 561.7 (4 lines of 140.4) | not visible | 44 × scale² per line |

### Answers

1. **Is `lineHeight` scaled twice?** Yes, for the typography tokens (C, D, F): react-strict-dom resolves the `rem` against `fontScale` (f27), and React Native scales the resulting number again. Row A is the control: RN alone scales once. `lineHeight3` and `lineHeight7` were measured; `lineHeight1`..`lineHeight9` are all `rem` defineVars, so they are expected to behave the same (not measured). The doubled `fontSize` is not the only doubled value: line boxes grow as fast as the text.
2. **Does the heading break mid-word because of the doubled `fontSize`?** Yes, and already at accessibility-medium, not only at extra-large: "Accessibility heading" wraps to 4 lines (561.7 pt = 4 × 140.4) in a 386 pt wide box, and the first two read "Access" / "ibility" (`assets/f29-probe-accessibility-medium.png`; the rest is under the debug toast). The text itself is doubled too: the "Ag" widths go from 29 to 197 pt (D) and from 17.3 to 115 pt (C) between scale 1 and 2.643, about scale squared. At scale 1 it is one line, 44 pt high, 342 pt wide.
3. **Row E is not a counter-example.** A `rem` `lineHeight` written inline resolved once here; the cause is a hypothesis (react-strict-dom resolving it at the root size on that path), not measured. So only the token path, a `css.defineVars` value, picks up the `fontScale` factor. The components use tokens, so the doubling is what ships. A fix that divides the scale out of `lineHeight` must therefore not be applied to an inline `rem` value that was never scaled by react-strict-dom, or it will shrink it.

### What f28 must do

The root fix recommended in f27 (divide the scale out of `fontSize` and `lineHeight`) covers `lineHeight` and must include it: a `fontSize`-only fix would leave the line box at `fontScale` times the new text height, which is a larger gap than design at every scale above 1. Its verification can reuse this probe's rows C, D and F: after the fix each should read 20, 32 and 44 per line times the scale once (35.7, 57.2, 78.6 at 1.786).

### Not measured

Android; one device only (iPhone 17 Pro, iOS 26.5); the `examples/native` page heading itself (the probe route's `Heading` was measured instead); the heading at extra-large (the probe page is not scrollable); glyph size directly (only line boxes and "Ag" widths); why an inline `rem` `lineHeight` resolves once; `lineHeight` tokens other than 3 and 7. The `holds-until` line from f25 still applies to every shim.
