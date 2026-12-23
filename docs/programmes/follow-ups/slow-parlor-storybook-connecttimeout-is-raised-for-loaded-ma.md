+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Storybook connectTimeout is raised for loaded machines

## Question

On this machine under load, the storybook project's browser connect failed at the
default 60 s, before any story ran. Passing 250 s or more fixed it. The default is too
short for a loaded host.

## Look at

- `vitest.config.ts`: the `storybook` project's browser settings.
- The Tooltip Escape ticket's run (greenrack#449), where the connect failed before the stories ran.

## Answer looks like

The `storybook` project sets a `connectTimeout` of at least 250 s, with a comment giving
the reason, and the storybook tests run green on a loaded machine.
