+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The command-palette recipe is checked in both themes and with a screen reader

## Question

Does the `command-palette` recipe (greenrack#360, v7.22.0) read right in light
and dark, and does a screen reader announce its options and the "N results"
live region? t11 in kb-vision's triage-inbox ran neither check: its live region
is tested by text only.

## Look at

- The `CommandPalette` story in `Recipes.stories.tsx`.

## Answer looks like

Light and dark screenshots of the open palette, and a VoiceOver (or NVDA) pass
that names what is announced on open, on arrow keys and after typing. Anything
wrong is fixed or filed.
