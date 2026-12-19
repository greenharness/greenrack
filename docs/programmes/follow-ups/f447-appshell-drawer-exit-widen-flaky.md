+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The AppShell story "Drawer Exit Complete Widen" fails intermittently in CI

## Question

Why does the story `Drawer Exit Complete Widen` (`packages/ui/src/components/AppShell/AppShell.stories.tsx`)
fail in the Storybook Tests job with `expected "onDrawerExitComplete" to be
called 1 times, but got 0 times`? It failed three attempts in a row on a
docs-only PR (greenrack#371, head d94dba7), and passed on other heads (main
cc95436). Is the story racing the drawer's exit transition under CI load?

## Look at

- The story and `AppShell.Rail`'s `onDrawerExitComplete` (d4e269be8; widen story
  0b134d288).
- The "ResizeObserver loop completed with undelivered notifications" error
  logged just before the failure.

## Answer looks like

The story waits for the exit through the component's own signal, not a timer, and
passes on repeated CI runs of an unrelated change.
