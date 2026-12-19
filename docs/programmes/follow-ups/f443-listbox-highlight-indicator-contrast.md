+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The Listbox highlighted row holds 3:1 against the dialog

## Question

The highlighted `Listbox` option is a fill of 1.08:1 to 1.12:1 against the dialog with no outline; WCAG 1.4.11 asks 3:1 for the active item's indicator. The Kbd fill equals the highlight fill, so inside the active row only the Kbd's own 1.2:1 border separates it. Found in f440.

## Look at

- `packages/ui/src/components/Listbox/` highlight style; the `command-palette` recipe in `Recipes.stories.tsx`.
- f440's Resolution (measured ratios per theme).

## Answer looks like

The highlight takes a token fill or outline that measures 3:1 in light, dark and high-contrast, and the Kbd stays distinct inside it; measured in a browser.
