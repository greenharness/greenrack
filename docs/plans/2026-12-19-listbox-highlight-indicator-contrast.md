---
status: active
branch: prog/follow-ups/f443-listbox-highlight-indicator-contrast
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f443-listbox-highlight-indicator-contrast
---

# Listbox highlight holds 3:1 against its surface

## Goal

The highlighted `Listbox` option shows an indicator of at least 3:1 against
the dialog in light, dark and high-contrast (WCAG 1.4.11), and a `Kbd` inside
the row stays distinct from the row fill. Today the fill is `bgCardHover`
(1.08:1 to 1.12:1), which is also the Kbd's fill.

## Steps

1. `Listbox/styles.css.ts` `optionHighlighted`: fill `colors.bgSelected`
   (accent tint, no longer the Kbd's `bgCardHover`) plus a leading inset bar
   `inset borders.accent 0 0 0 colors.accent` (accent is 3:1+ on the card in
   every theme). The transparent outline stays for forced-colors.
2. Measure in a browser (Storybook `command-palette` recipe, three themes):
   bar vs dialog ratio, Kbd fill vs row fill. Record in the PR.
3. Run Listbox/recipe tests.

## Code review

react

Delta: `Kbd` border takes `borderStrong` (was `border`, 1.05 to 1.24:1 on the row), so a Kbd in the highlighted row keeps an edge distinct from the tint.
