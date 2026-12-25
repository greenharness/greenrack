+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Button does not forward aria-keyshortcuts

## Question

Filed from triage-inbox t12's Resolution (kb-vision PR #111, 2026-12-19). t12
names `aria-keyshortcuts` on `Button` as an upstream greenrack gap: a button
that opens a shortcut-driven surface (the ⌘K palette, for example) cannot
announce its key through the component. Does `Button` need to forward the
attribute, and does the ARIA pass-through follow the same rule as
`aria-disabled` (f404)?

## Look at

- `Button`'s props and its forwarded attributes in greenrack's source, next to
  f404 (`Button` forwards `aria-disabled`).
- kb-vision's palette trigger after PR #111, for where the shortcut is
  announced today.
- `docs/plans/2026-12-19-greenrack-command-palette-recipe.md`, which left
  `aria-keyshortcuts` on the trigger to consumers, though `Button`'s closed
  prop list gives them no way to pass it.

## Answer looks like

Either `Button` forwards `aria-keyshortcuts` with a test that the attribute
reaches the DOM, or the Resolution says the attribute stays off the component
and what the palette trigger uses instead.
