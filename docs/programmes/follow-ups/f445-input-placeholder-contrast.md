+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The Input placeholder holds 4.5:1 in every theme

## Question

The `Input` placeholder is 4.16:1 in dark, below 4.5:1, and the same grey in light and high-contrast. Found in f440.

## Look at

- `packages/ui/src/components/Input/` placeholder color; the colors tokens.

## Answer looks like

The placeholder color is a token that measures at least 4.5:1 against the field in light, dark and high-contrast, measured in a browser.

## Resolution

gist: `Input` and `Textarea` set `::placeholder` to `colors.textSubtle`; measured in Chrome (Storybook) at 5.33:1 in light, 5.55:1 in dark and 8.33:1 in high-contrast, both fields.

The cause was that `Input` set no placeholder color, so the browser's default grey showed (4.16:1 in dark). `Textarea` had the same gap and got the same line. No new token: `textSubtle` was already specified as at least 4.5:1 on `bg`.
