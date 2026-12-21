+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: from a fresh frozen install the patched `@expo/cli` passes the prebuild's template extract; `expo run:ios` itself was not run (no simulator answers on this host).

- `pnpm install --frozen-lockfile --ignore-workspace` in `examples/native` applied `@expo__cli@54.0.22.patch` (the `extractNpmTarballAsync` body in `build/src/utils/npm.js` carries the `holds-until` comment and `input: transformStream.iterator(...)`), with no edit to `node_modules`.
- `CI=1 npx expo prebuild --platform ios --no-install` then downloaded the template and printed `✔ Created native directory`, `✔ Finished prebuild`; no "extract needs input or file". `expo run:ios` runs this same prebuild before its native build, so the step f456 and f468 broke now passes.
- Not shown: the native build and launch. `xcrun simctl list devices` hangs past 30 s here (CoreSimulator does not answer), so no simulator could be booted. The generated `ios/` was removed; the patch needed no fix.

decided-by: agent (ADR-0080)
