---
status: approved
ticket: greenrack:follow-ups/f458-listbox-group-heading-plan-verification-command
branch: prog/follow-ups/f458-listbox-group-heading-plan-verification-command
repos: greenrack
adrs: none
---

# Name the passing verification command in the f451 plan

## Goal

The f451 plan's Verification names the command that passes on its branch.

## Findings

- The per-file `pnpm --filter @greenharness/greenrack-ui exec vitest run ...` fails the token-equality test: it needs the unit project's transform.
- Root `test:unit` is `vitest --project=unit`; it passed the file (1146 passed).

## Phases

1. In `docs/plans/2026-12-20-listbox-native-group-heading-level.md` Verification, name `pnpm test:unit --run listbox-native-group-heading` (root unit project, file filter), expected 4 tests pass; keep the Actual note.
2. Ticket Resolution, `status = "closed"`.

## Verification

`pnpm test:unit --run listbox-native-group-heading`. Expected: the 4 tests of that file pass.

Actual: run on origin/main (f8c40b30b): 1 test file, 4 tests passed (`names no level` among them).
