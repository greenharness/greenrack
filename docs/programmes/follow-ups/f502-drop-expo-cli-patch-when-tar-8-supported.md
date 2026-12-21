+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = ["f514-examples-native-expo-sdk-55-drops-tar"]
repos = ["greenrack"]
+++

# Drop the `@expo/cli` patch once `@expo/cli` supports tar 8

## Question

f468 (greenrack#416) keeps the tar 8 override (every tar 7 release is flagged by `npm audit`) and patches `@expo/cli@54.0.22` to pass its stream as tar's `input`. holds-until: a published `@expo/cli` release extracts its template with tar 8 unpatched. When that release exists, can the patch, its `patchedDependencies` entry and its lockfile hash go, with `expo` upgraded to it?

## Look at

- `examples/native/patches/@expo__cli@54.0.22.patch`, `examples/native/package.json` (`patchedDependencies`, the `tar` override) and the lockfile.
- The `@expo/cli` changelog, for the `tar` dependency range.

## Answer looks like

A PR that upgrades `@expo/cli`, removes the patch and its registration, and shows the 3 MB extract check of f468 passing unpatched. Until such a release exists the ticket stays open.

## Handoff

held: no `@expo/cli` release extracts with tar 8 unpatched. 54.0.28, the newest 54.x (`sdk-54`), still depends on `tar` `^7.5.2`. 55.0.37, 56.1.27, 57.0.35, 58.1.26 and 59.0.5 have no `tar` dependency (they use `multitars`), so the patch goes with an SDK 55+ upgrade of `examples/native`, which is f514. Checked 2026-12-21 with `npm view @expo/cli@54 dependencies.tar`; no run, no PR. decided-by: agent (ADR-0080): wait for f514 instead of a 54.x tar 8 release, which is unlikely. f502 closes with f514. f468's carried review finding (the patch leaves the pipeline's source stream open when the extract fails) goes away with the patch.

## Resolution

gist: closed by f514 (greenrack#425, merged as `51c53d141`). `examples/native` is on Expo SDK 55, which has no `tar` dependency, so the `@expo/cli` patch, its `patchedDependencies` entry and the `tar` override are gone. Its one carried review finding (the patch leaves the source stream open on a failed extract) went with the patch. decided-by: agent (ADR-0080)
