---
ticket: greenrack:follow-ups/f442-command-palette-meta-k-in-browser
status: approved
---

# Command palette Meta+K in a real browser

## Goal

Meta+K (Ctrl+K off macOS) opens the `command-palette` recipe in a real browser,
or the handler is fixed and the play test guards the real cause.

## Steps

1. Serve Storybook, send real key events (CDP `Input.dispatchKeyEvent`, and the
   driver's press_key) to the `CommandPalette` story, record what opens.
2. If the handler fails: fix it and make the play test use a real key path.
   If it works: the earlier miss was the driver; record the evidence in the
   ticket Resolution (and add a user-event keyboard step to the play test if cheap).
