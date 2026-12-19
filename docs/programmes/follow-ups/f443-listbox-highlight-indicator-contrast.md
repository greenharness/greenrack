+++
type = "task"
mode = "afk"
status = "open"
blocked_by = ["f425-appshell-widen-exit-story-times-out-in-ci"]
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

## Handoff

held: greenrack#376 (branch `prog/follow-ups/f443-listbox-highlight-indicator-contrast`, head `f7da16f`) holds the change: an accent bar over a `bgSelected` tint, measured 8.00, 7.58 and 7.43:1 against the dialog, and a `borderStrong` Kbd border. Every check passes except Storybook Tests, which failed five times (run 50524454884) on `AppShell › Drawer Exit Complete Widen`, the flake f425 tracks. f425's 5 s timeout (greenrack#357) did not fix it, so re-running will not help. Merge #376 once f425 lands and its Storybook Tests pass. The native `optionFilled` highlight is filed as f450.
