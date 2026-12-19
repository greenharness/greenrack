+++
type = "task"
mode = "hitl"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# A real VoiceOver or NVDA pass on the open command palette

## Question

f440 read the accessibility tree in Chromium but ran no screen reader: this host has none an agent can drive. Does VoiceOver or NVDA announce the dialog name, the focused combobox, the "N results" status, each option on arrow keys and "No results"? Needs a person with a screen reader.

## Look at

- The `CommandPalette` story in `Recipes.stories.tsx` (run `pnpm storybook` in the repo root).
- f440's Resolution for the expected tree: dialog "Command palette", combobox "Search commands", status "7 results", "2 results" after "vault", "No results" after "zzz".

## Answer looks like

A short transcript of what the screen reader said on open, on arrow keys and after typing; anything wrong is filed as an `afk` ticket.
