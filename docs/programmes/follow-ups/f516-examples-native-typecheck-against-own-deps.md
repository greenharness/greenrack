+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Typecheck `examples/native` against its own dependency versions

## Question

f514 (greenrack#425) reported that `pnpm typecheck:native` runs against `packages/ui`, which does not use the example's dependency versions, so it checked nothing about the SDK 55 move. Is there a typecheck that compiles `examples/native` itself against the versions in its own lockfile, and if not, does one pass on the example as it is on `main`?

## Look at

- `examples/native/package.json` and `examples/native/tsconfig*.json`, and the root `package.json` script `typecheck:native`.
- Whether the example's own `typescript` and `expo` types resolve from its `node_modules`.

## Answer looks like

A script, or the existing one re-pointed, typechecks `examples/native` with its own dependencies from a frozen install, and it passes on `main`. If the example has no tsconfig of its own, the ticket adds a minimal one that extends the Expo base config. The result is recorded in the Resolution with the exact command.
