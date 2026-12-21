+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The examples/native lockfile pins a tar that @expo/cli 54 cannot use

## Question

f456 found that the `examples/native` lockfile pins `tar@8.1.2` for `@expo/cli` 54, and `expo run:ios` prebuild then fails with "extract needs input or file". The session got past it by pointing the `@expo/cli` `tar` link in the untracked `node_modules` at `tar@6.2.1`, which changes no tracked file. Can the lockfile or the package's overrides pin a `tar` that `@expo/cli` accepts, so a fresh install builds?

## Look at

- `examples/native/package.json` and its lockfile, the `tar` entries.
- `@expo/cli` 54's `tar` dependency range.
- f456 (greenrack#401), for the failing prebuild.

## Answer looks like

A fresh `pnpm install` in `examples/native` followed by `expo run:ios` prebuild passes without editing `node_modules` by hand, and the pin is recorded in a tracked file.

## Resolution

gist: the tar 8 override stays (every tar 7 is flagged by audit); `@expo/cli@54.0.22` is patched in `examples/native/patches/` to pass its stream as tar 8's `input`.

A frozen install applies the patch (lockfile `patchedDependencies`), and a real `.tgz` extracts through the patched `extractNpmTarballAsync`. `expo run:ios` itself was not run.
