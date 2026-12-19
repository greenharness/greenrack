+++
type = "task"
mode = "afk"
status = "open"
blocked_by = ["f443-listbox-highlight-indicator-contrast"]
repos = ["greenrack"]
+++

# The native Listbox highlighted row holds 3:1

## Question

f443 gives the web `Listbox` highlight an accent bar over `bgSelected` (greenrack#376). The native `optionFilled` style still fills with `bgCardHover`, about 1.1:1 against the dialog, below the 3:1 WCAG 1.4.11 asks for the active item's indicator. Found in f443.

## Look at

- The native `Listbox` file in `packages/ui/src/components/Listbox/`, style `optionFilled`.
- f443's web style and its measured ratios (greenrack#376).

## Answer looks like

The native highlighted option uses the same tokens as the web one and measures 3:1 against the dialog in light, dark and high-contrast.
