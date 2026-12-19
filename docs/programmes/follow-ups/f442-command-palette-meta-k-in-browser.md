+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The command-palette Meta+K shortcut is checked in a real browser

## Question

Does Meta+K open the `command-palette` recipe in a real browser? In f438's
browser check (greenrack#364) the shortcut did nothing and only a click on
"Search" opened the palette; the shortcut rests on the recipe's play test.

## Look at

- The `CommandPalette` story in `Recipes.stories.tsx` and its play test.
- Whether the browser check's key event reached the page (a driver limit) or
  the handler does not fire.

## Answer looks like

Meta+K (and Ctrl+K off macOS) opens the palette in a real browser, or the
handler is fixed and the play test guards the real cause.
