+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: Meta+K and Ctrl+K open (and a second press closes) the palette in a real browser; the handler is right, f438's miss was the check.

In Chrome (the DevTools `press_key` driver, the one f438 used; the page saw trusted key events; viewport 1280x800) on the `CommandPalette` story: Meta+k and Control+k each reached the page (trusted Meta/Control then k, flags set) and opened the dialog with its combobox; Meta+k after a click on "Search" closed it. The document `keydown` handler in `command-palette.recipe.tsx` needs no change. The likely cause of f438's miss: the story's play function runs for an estimated 5 to 6 s after load (not timed) and itself opens and closes the palette, and the page reads "preparing story" with an empty root first, so a key pressed in that window lands before the recipe mounts or on top of the play test's own toggling. The play test already guards the handler; no test change (it sends synthetic `KeyboardEvent`s to `document`; a trusted-key step is not cheap in the story runner, and the real-browser check above covers that path).
