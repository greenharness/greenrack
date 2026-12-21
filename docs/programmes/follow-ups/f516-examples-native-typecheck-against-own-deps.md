+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: `pnpm typecheck:native:example` typechecks `examples/native` against its own frozen install and passes.

Command: `pnpm --dir examples/native install --frozen-lockfile --ignore-workspace && pnpm install --frozen-lockfile && pnpm typecheck:native:example` (CI: `pnpm native:install` then the new step). The tsconfig already existed and extends `expo/tsconfig.base`; it gained `moduleSuffixes` and `noEmit`. The first run failed with 5 errors in `packages/ui` from two `@types/react` copies (19.2.18 in the example, 19.2.14 in the workspace); the example's pin is now exact `19.2.14`. The ticket's premise held: `typecheck:native` checks `packages/ui` only.
