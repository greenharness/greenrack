+++
type = "task"
mode = "afk"
status = "open"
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
