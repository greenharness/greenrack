---
status: approved
ticket: greenrack:follow-ups/f445-input-placeholder-contrast
branch: prog/follow-ups/f445-input-placeholder-contrast
repos: greenrack
adrs: none
---

# Input and Textarea placeholders hold 4.5:1 in every theme

## Goal

`Input` sets no placeholder color, so the browser's default grey shows (4.16:1
in dark, the same grey in light and high-contrast). Give `Input` and `Textarea`
the existing `colors.textSubtle` token for `::placeholder`: the lowest-emphasis
readable text, at least 4.5:1 on `bg` (dark #8a8a8a, light #6b6b6b, high-contrast
#a3a3a3, all on the field's `bg`).

## Phases

1. [x] `::placeholder: {color: colors.textSubtle}` in the `base` style of
       `Input/styles.css.ts` and `Textarea/styles.css.ts`.
2. [x] Verify in Chrome: computed placeholder color and contrast against the field
       in light, dark and high-contrast.

Native: react-strict-dom reads `color` inside `::placeholder` as
`placeholderTextColor`, so React Native takes the same token; not checked on a device.

## Verification

Chrome, Storybook `components-input--default` and `components-textarea--default`,
theme by `globals=backgrounds.value`. Computed `::placeholder` against the field's
own `background-color`:

| Theme         | Expected           | Actual | Ratio  |
| ------------- | ------------------ | ------ | ------ |
| light         | #6b6b6b on #fff    | same   | 5.33:1 |
| dark          | #8a8a8a on #0f0f0f | same   | 5.55:1 |
| high-contrast | #a3a3a3 on #000    | same   | 8.33:1 |

## Code review

react
