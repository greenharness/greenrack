+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The native `Listbox.Group` heading has a style of its own

## Question

Does the native `Listbox.Group` heading deserve its own text style? It reuses
the muted style of the empty message (greenrack#364, f438's last low review
finding), so a heading and an empty message look alike on a device.

## Look at

- `packages/ui/src/components/Listbox/`, the native group and its styles.

## Answer looks like

The native group heading takes a style from tokens that matches the web
heading (an overline or label preset), or the ticket records why the shared
style stays. Checked on the iOS simulator in light and dark.
