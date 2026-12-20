+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The f451 plan's Verification names a per-file vitest run that fails

## Question

The implementation review of greenrack#389 (f451) left one finding open. The plan `docs/plans/2026-12-20-listbox-native-group-heading-level.md` names `pnpm --filter @greenharness/greenrack-ui exec vitest run test/listbox-native-group-heading.test.ts` as its Verification command. That per-file run fails the token-equality test, which needs the unit project's transform. `pnpm test:unit` passes it (1146 passed). The plan should name the command that was actually run.

## Look at

- `docs/plans/2026-12-20-listbox-native-group-heading-level.md`, the `## Verification` section.
- The root `package.json` `test:unit` script, for the command to name.

## Answer looks like

The plan's Verification names the command that passes on the branch (`pnpm test:unit`, or the per-file run through the root unit project), with the expected result stated. The plan's Actual note stays as the record of why.

## Resolution

gist: the f451 plan's Verification now names `pnpm test:unit --run listbox-native-group-heading` (root unit project); run on origin/main: 1 file, 4 tests passed.

The plan's Actual note stays as the record of why.
