+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# `expo run:ios` prebuild is not run with the `@expo/cli` tar 8 patch

## Question

f468 (greenrack#416) patched `@expo/cli@54.0.22` in `examples/native/patches/` so its template extract works with the tar 8 override. It checked the patched `extractNpmTarballAsync` on a 3 MB `.tgz`; `expo run:ios` itself needs a booted simulator and a native build and was not run. From a fresh `pnpm install` in `examples/native`, does `expo run:ios` get through its prebuild without editing `node_modules`?

## Look at

- `examples/native/patches/@expo__cli@54.0.22.patch` and `patchedDependencies` in `examples/native/package.json`.
- f468 and f456 (greenrack#401), for the failing prebuild ("extract needs input or file").

## Answer looks like

A fresh frozen install in `examples/native` followed by `expo run:ios` on a simulator passes the prebuild's template extract, and the Resolution says so. If it fails, the failure is quoted and the patch is fixed.
