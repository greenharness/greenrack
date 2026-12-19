+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The AppShell Widen exit story fails in CI at its 1 s `waitFor`

## Question

`DrawerExitCompleteWiden` in `AppShell.stories.tsx` (added with f424) passed in the author's browser but failed in CI on 4 of the last 7 runs (the `main` run for `df6a5c68`, and three runs of PR 355), always with `expected "onDrawerExitComplete" to be called 1 times, but got 0 times` at 1032–1045 ms, which is the 1000 ms default of `waitFor`. The story waits for a resize observer, the collapse and the exit animation in turn. Does a longer `waitFor` timeout make it pass on a loaded runner, or is the callback not called there at all?

## Look at

- `DrawerExitCompleteWiden` in `packages/ui/src/components/AppShell/AppShell.stories.tsx`.
- CI runs 50435598388 (`main`), 50442916580 and 50444916120 (PR 355), job "Storybook Tests".

## Answer looks like

The story passes in CI on repeated runs. If a longer timeout is not enough, the story or the shell is changed so the callback is called, and the ticket says why it was not.
