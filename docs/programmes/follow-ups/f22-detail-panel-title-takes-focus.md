+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# DetailPanel and Drawer titles can take focus

## Question

The title of `DetailPanel` and `Drawer` cannot take focus (no `tabIndex={-1}` or focus target), so a consumer cannot return focus to the panel heading after a dialog closes (duro-app t43). Give the title a programmatic focus target.

## Look at

- `DetailPanel.Title` and `Drawer.Title` sources; how `Dialog` restores focus.
- accessibility skill, focus management.

## Answer looks like

A greenrack PR where each Title is programmatically focusable (a ref or `tabIndex={-1}`, not in the tab order, no visible ring on click), with a test that focus() lands on it, and a minor or patch changeset.

## Resolution

gist: `DetailPanel.Title` and `Drawer.Title` carry `tabIndex={-1}`, `outline: none` and a `ref` prop, so a consumer can focus them programmatically; stories assert `focus()` lands (patch changeset `title-takes-focus`).
