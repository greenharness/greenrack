---
status: done
plan-id: p-f35-hook-keeps-failing-doctor-report
branch: prog/follow-ups/f35-greenrack-hook-doctor-output
repos: [greenrack]
ticket: decisions:follow-ups/f35-greenrack-hook-doctor-output
---

# The session hook keeps a failing doctor report

The generated `greenrack-catalog.sh` deletes `doctor --session` output when doctor exits non-zero, and says nothing. A failing run is the case worth showing, and the last good report stays instead.

## Phases

- `packages/cli/src/hook-script.ts`, the doctor block: on a non-zero exit below 128 with non-empty output, publish that output as the cached report and do not write the doctor key, so the next session reruns it. On a non-zero exit with no output, or a kill by the watchdog (status 128 or more), keep the last report and print one stderr line (none when the catalog fetch already printed one).
- `packages/cli/test/hook-pin.test.ts`: tests for both.
- `.changeset/hook-keeps-failing-doctor-report.md`: patch.

## Behaviour

- Exit 0: report cached and key advanced, as before.
- Exit 1 to 127 with output: the output replaces the cached report, the key stays, so each session reruns until doctor passes.
- Otherwise: cached report and key untouched, one stderr line says doctor did not finish and reruns next session.

## Non-goals

- No change to `doctor --session`'s own exit codes.

## Code review

- greenrack: none — one shell block and its tests, covered by implementation-review.

## Verification

- Hook tests under sh and dash (`vitest run --project=unit packages/cli/test/hook-pin.test.ts`): a passing doctor caches its report and writes the key; a failing doctor with output replaces the report and the key stays at its previous value, and the next passing run advances it; a failing doctor with no output keeps the report and key and warns; exit 143 publishes nothing and warns; a stale cache with a matching pin and a failed refresh still gets the doctor warning. Observed: 55 of 55 pass, both shells.

## Implementation review

- implementation-review round 1: approve-with-changes; 5 findings, all fixed (message and plan agree, `fetch_failed` set only where a line prints and initialised, key asserted unchanged, plan Verification observed).
- implementation-review delta: approve-with-changes; 2 low test findings fixed (stale-cache test backdated a day, `staleTime`, asserts the fetch ran and no catalog warning). The five `r` name candidates were ruled fine.
