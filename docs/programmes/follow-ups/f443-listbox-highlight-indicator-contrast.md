+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: the highlighted option has a 3px accent bar (7.4:1 to 8.0:1 against the dialog in light, dark and high-contrast) over an accent tint that is no longer the Kbd's fill; the Kbd border takes `borderStrong`.

Measured in Chromium on the `command-palette` recipe (computed styles, WCAG 2.x): bar vs dialog 8.00 (light), 7.58 (dark), 7.43 (high-contrast); bar vs tinted row 6.57, 5.81, 4.84. Forced-colors keeps the transparent outline. No option in the recipe that is highlighted holds a Kbd, so the Kbd-in-row ratio is the hypothetical one: the Kbd fill still equals `bgCardHover`, 1.11 to 1.42:1 against the tinted row, and its border is now `borderStrong`. Screenshots: /tmp/f443-shots/.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f443-listbox-highlight-indicator-contrast.md
