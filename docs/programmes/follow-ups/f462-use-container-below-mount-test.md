+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# `useContainerBelow` has no test that it measures at mount

## Question

f425 (greenrack#396) made `useContainerBelow` measure its element in its effect, so a width change before the ResizeObserver's first report still flips `below`. The race never reproduced locally, so no test fails without the change: the AppShell stories pass with and without it. Does a browser test that mounts the hook on an element narrower than `sm` see `below` true before the first animation frame, and see it flip when the element is widened, and does that test fail on the old hook? Filed from f425's leftovers (the implementation reviewer asked for it).

## Look at

- `packages/ui/src/hooks/useContainerBelow.ts`, and the hook before greenrack#396 (`git show 3561d20a7^1:packages/ui/src/hooks/useContainerBelow.ts`).
- The repository's existing vitest browser tests (`vitest/browser`) for the harness to mount a hook on a sized element.

## Answer looks like

A browser test in `packages/ui` that passes on origin/main and fails when the mount measurement is reverted (shown in the PR by running it against the old hook). If the old hook cannot be made to fail in a test, the ticket says why and closes with the test kept as a guard.

## Resolution

gist: a story test (`useContainerBelow.stories.tsx`) mounts the hook on a 400px element and sees `below` true when the ResizeObserver first reports, then false after widening; it fails on the hook before greenrack#396 (`expected 'false' to be 'true'`) and passes now.
