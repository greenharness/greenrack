+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Native `rem` sizes scale twice: audit greenrack's native layer

## Question

f25 found that react-strict-dom 0.0.55 resolves `rem` as `fontScale * 16 * value`, and its native build never sets `allowFontScaling={false}`, so React Native scales the text a second time. The OrderedList cell is squared to match, which fixes that one cell. At accessibility-extra-large the whole `examples/native` page is unusable, with even the heading breaking mid-word. Which other greenrack native sizes built from `rem` or from text are doubled, and is one fix at the root better than one fix per component?

## Look at

- `examples/native` at accessibility-extra-large on the iOS simulator (the heading breaks mid-word).
- Every native component in greenrack that reads `rem`, `fontScale` or `useFontScale`: search with `git grep -n "fontScale\|useFontScale"` and the `rem` values in the native `css.create` calls.
- The `holds-until` line added by f25 (greenrack#278), which names when the squaring goes away.

## Answer looks like

A list of the native components whose size is doubled, with the screenshot evidence. The Resolution offers 2 to 4 options for the fix (for example `allowFontScaling={false}` at the root, keeping the scale out of `rem`, or one fix per component), with a recommendation first. The choice is the person's.

## Resolution

gist: Every native text size is doubled, because the typography tokens are `rem`; the Textarea `maxRows` cap (px) is the one other place that follows the text. Recommended fix: one root fix that divides the scale out of `fontSize`/`lineHeight`, not one fix per component.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f27-native-rem-double-scale-audit.md

### Cause (react-strict-dom 0.0.55, `dist/native/index.js:72,83`)

`rem` resolves to `fontScale * 16 * value`, and the native `Text` is not given `allowFontScaling={false}`, so React Native multiplies by `fontScale` again: text is `fontScale²` times its design size.

### Which greenrack sizes are doubled

Only `rem` (and text-derived) values reach that path. A `git grep "[0-9]rem"` over `packages/tokens/src` and `packages/ui/src` (stories and typecheck files aside) finds:

1. **All text.** `packages/tokens/src/tokens/typography.css.ts` holds 27 `rem` values: `fontSizeXs`..`fontSizeHeading`, `fontSize1`..`fontSize9`, and `lineHeight1`..`lineHeight4`. Every component that sets `fontSize: typography.*` (Text, Heading, Button, Input, Textarea, Field, Tag, Menu items and the rest) renders at `fontScale²`. That is why the `examples/native` heading breaks mid-word at accessibility-extra-large: `headingXl` is 36px × fontScale².
2. **Badge** (`Badge/styles.css.ts:30`): a raw `fontSize: '0.625rem'`, doubled the same way.
3. **Line heights.** `lineHeight1`..`lineHeight4` are `rem`, so rsd scales them once and RN may scale them again; whether RN scales a numeric `lineHeight` was not measured, so this is unverified.
4. **Textarea `maxRows`** (`Textarea/native.css.ts`): its row height is built in px from `fontSizeSm` at the root size, so at `fontScale > 1` the real row is `fontScale²` taller and the cap shows fewer rows than asked. Same bug class as the OrderedList cell (f20, f25).
5. **OrderedList cell**: already squared by f25 (greenrack#278).

Not doubled: every `px` token (spacing, sizes, radii, borders). They stay fixed under system text size, which is the intended native behaviour. `useFontScale` is read only by OrderedList (`git grep "fontScale\|useFontScale"`).

### Evidence

Not captured. The installed `app.duro.example.native` build on the iOS 26.5 simulator launched to a blank white screen at accessibility-extra-large (no Metro bundle served from this session), so there is no screenshot of the broken heading from here; the f25 report is the only on-device sighting. The list above comes from the rsd source and the token files. Whoever takes an option should capture before and after at accessibility-medium and accessibility-extra-large.

### Options for the fix (the choice is the person's)

1. **Root post-processing (recommended).** One greenrack layer over the native styles divides `fontSize` and `lineHeight` by `fontScale` (or resolves `rem` against 1), so text scales once, through RN. One place, covers Badge and future tokens; OrderedList and Textarea then drop their squaring. Cost: a native-only shim over rsd behaviour, with a `holds-until` line like f25's.
2. **Keep the scale out of `rem`.** Emit native typography tokens in `px` (the `*_PX` keys exist) and let RN scale the `Text` once. Smallest change, no runtime shim, but it forks web and native token values, and the `lineHeight` question needs measuring.
3. **`allowFontScaling={false}` at the root.** Not reachable: rsd builds the native `Text` itself and exposes no prop for it, so it needs an upstream change (out of scope per the map) or a patch.
4. **One fix per component.** Square each size as the OrderedList cell is. Not recommended: it leaves all text doubled and spreads a workaround over about 30 components.
