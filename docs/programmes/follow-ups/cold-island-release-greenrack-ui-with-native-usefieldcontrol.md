+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Release greenrack-ui with native useFieldControl

## Question

Found in f569 (greenrack#467, merged `c80937a`): the native entry of `@greenharness/greenrack-ui` now exports `useFieldControl` and `FieldControlProps`, but the plan cut no release, so published native consumers do not have them yet. Is `@greenharness/greenrack-ui` released with a version that carries `c80937a`?

## Answer looks like

A published `@greenharness/greenrack-ui` version whose native entry exports `useFieldControl` and `FieldControlProps` (checked by installing it), named in the Resolution with its tag.

## Look at

- `packages/ui/package.json` and the repository's release process (the `tag-release` skill): the current published version and how a tag drives the publish.
- `packages/ui/src/index.native.ts`: the export line from `c80937a`.
