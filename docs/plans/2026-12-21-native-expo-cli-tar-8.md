---
status: approved
ticket: greenrack:follow-ups/f468-examples-native-lockfile-pins-tar-8-for-expo-cli
branch: prog/follow-ups/f468-examples-native-lockfile-pins-tar-8-for-expo-cli
repos: greenrack
adrs: none
---

# Make @expo/cli 54 extract with the pinned tar 8

## Goal

A fresh `pnpm install` in `examples/native` followed by `expo run:ios` prebuild passes without editing `node_modules`, with the fix in a tracked file.

## Findings

- `tar@<8.0.2 -> ^8.0.2` is a security override: every tar 7 release is flagged by `npm audit` (ranges up to `<8.0.2`), so pinning tar 6/7 reopens the advisories the override closed.
- `@expo/cli` 54 `build/src/utils/npm.js` pipes a stream into `tar.extract(opts, files)`. tar 8's `extract` is promise-based and reads `opts.input`: it throws "extract needs input or file".

## Phases

1. Keep the override; patch `@expo/cli@54.0.22` (`pnpm patchedDependencies`) so `extractNpmTarballAsync` passes the stream as `input` (an iterator with `destroyOnReturn: false`, so tar closing at the archive's end does not abort the download). `holds-until:` @expo/cli supports tar >= 8; then drop the patchedDependencies entry.

## Verification

Frozen install; extract a 3 MB `.tgz` through the patched `extractNpmTarballAsync`: the file is byte-identical and the returned hash equals the tarball's md5. Unpatched, the same call throws "extract needs input or file". `expo run:ios` itself was not run.
