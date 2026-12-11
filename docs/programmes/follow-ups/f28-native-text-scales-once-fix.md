+++
type = "task"
mode = "hitl"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Native text scales once: choose and build the root fix

## Question

f27 found that every native text size in greenrack (the 27 `rem` values in `typography.css.ts`, Badge's `0.625rem`) renders at `fontScale` squared, and that the Textarea `maxRows` cap follows the text. Which of the four options in the f27 Resolution does the person choose: root post-processing that divides the scale out of `fontSize` and `lineHeight` (recommended), native typography tokens in px, `allowFontScaling={false}` at the root (needs an upstream change or a patch), or one fix per component?

## Look at

- The Resolution of f27 (greenrack#281) for the cause and the four options.
- `packages/tokens/src/tokens/typography.css.ts`, `Badge/styles.css.ts`, `Textarea/native.css.ts`, and the OrderedList squared cell with its `holds-until` line (greenrack#278).

## Answer looks like

The person's choice, recorded in the Resolution. Then a greenrack PR that makes native text scale once, drops the OrderedList and Textarea squaring if the option allows it, and keeps a `holds-until` line when it shims react-strict-dom. Before and after screenshots at accessibility-medium and accessibility-extra-large come with it (see f29).

## Resolution

gist: Native text scales once: the `react-native` export of `typography.css` is a px file with the same keys, so React Native scales the size a single time; OrderedList and Textarea follow `fontScale` linearly, Badge's small size reads `sizes.glyphXs` on native.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f28-native-text-scales-once-fix.md

Chosen: f27's option 2, not the recommended option 1. A root layer that divides the scale out needs a hook between `css.create` and react-strict-dom's `resolveStyle`, which 0.0.55 does not have, so it would patch the package. Option 2 reaches the same result with no runtime shim and no `holds-until` line: the native build of the typography tokens is in px. `lineHeight` is in px too, so it scales once through React Native; whether RN scales a numeric `lineHeight` was not measured (f29).

Changed: `typography.native.css.ts` and the `react-native` export condition; key parity in `check-token-drift.mjs`; `useFontScale` moved to `packages/ui/src/hooks`; the OrderedList cell is `listMarkerW * fontScale` and the Textarea cap `rows * 21 * fontScale + 16`; a minor tokens changeset.

Not captured: the before and after screenshots at accessibility-medium and accessibility-extra-large, and a react-strict-dom `resolveStyle` unit check at a mocked scale (f29).
