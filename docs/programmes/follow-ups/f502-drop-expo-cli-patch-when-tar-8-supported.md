+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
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
