---
status: done
branch: prog/follow-ups/f23-nested-card-rule-14-day-sample
repos: [greenrack]
ticket: greenrack:follow-ups/f23-nested-card-rule-14-day-sample
plan-id: p-01MB4M1940M95CT3M5SN2MMPDH
---

# Nested-card sample verdict and portal gap

## Review panel

📍 greenrack · 1 phase · 487 words · next: implement Phase 1. Panel: backend, lang:typescript, tui, unix (sonnet-5-6).
**Verdicts:** round 1 four approve-with-changes, round 2 approve; 1 carried; words 355 → 487 (×1.37).
👉 **Decide:** none; approve if fixing an unhit gap beside the verdict is in scope.
**Changed by review:** Resolution contents listed; lint coverage recorded; docstring corrected.

## Picture

```
 7 repos, origin/main ──> plugin 7.22.0, one rule ──> 1 warning (real)
                                                           │
                              verdict: keep `warn`; f18 hook not worth it
 gap: <UI.Card><UI.Dialog.Portal><UI.Card/> warns today, must not
```

The sample decides the verdict; the one gap it did not hit is fixed anyway.

## Goal

Record the fourteen-day sample of `greenrack/no-nested-card` in ticket f23
and close the one false positive the check of the known gaps reproduced.

## Behaviour

- A `Card` inside `UI.Dialog.Portal` (or any listed portal part reached
  through a namespace import of `@greenharness/greenrack-ui`) no longer warns.
- A `X.Dialog.Portal` whose `X` is not such a namespace changes nothing.

## Non-goals

- No change to the rule's severity in `recommended`.
- No scope analysis for a local `Card` shadowing the import: not seen in the sample.
- No tracking of aliased portal owners (`Dialog as Modal`): `Modal.Portal`
  still warns.
- No change to consumer repositories.
- No edit of ticket f18 or the map.

## Code review

- greenrack: lang:typescript

## Phases

- [x] Phase 1 — tests, fix, Resolution: `packages/eslint-plugin/test/no-nested-card.test.ts`, `packages/eslint-plugin/src/rules/no-nested-card.ts`, `docs/programmes/follow-ups/f23-nested-card-rule-14-day-sample.md`

1. In `packages/eslint-plugin/test/no-nested-card.test.ts` add: valid
   `Drawer.Portal`, `Select.Popup`, `Combobox.Popup`, namespace
   `UI.Dialog.Portal`; invalid mismatched `Dialog.Popup` and `UI.Dialog.Popup`, a Card inside a Card
   inside a portal, a Card in a `header=` prop, a Card in a render prop, and
   `Other.Dialog.Portal` where `Other` is not a ui namespace.
2. In `packages/eslint-plugin/src/rules/no-nested-card.ts`, `isPortal` also
   accepts `<namespace>.<Component>.<Part>` when `<namespace>` is in the rule's
   `namespaces` set and the pair is in `PORTAL_PART`. Correct the rule's doc
   comment: the namespace form is matched through the import, and an aliased
   portal owner still warns, so name matching can give a false warning.
3. In `docs/programmes/follow-ups/f23-nested-card-rule-14-day-sample.md` set
   `status = "closed"`, `due = "2026-12-26"` and write the Resolution: the count and `keep warn` verdict; that no consumer had upgraded, so the sample is a scratch lint with 7.22.0 and not each repository's own lint; that zero waivers therefore says nothing about how users react; the disposition of each known gap (namespace portal fixed, render prop and `header=` covered by tests, shadowing not seen); and that f18 is to be closed unbuilt.

## Sample (measured 2026-12-31)

Release v7.16.0, published 2026-12-12. No consumer locks 7.16.0 or later
(kb-vision 7.15.0; the other five 7.12.0), so each `origin/main` was linted
from a scratch directory with plugin 7.22.0 and only this rule, inline
disables ignored. One warning: social-planner
`app/components/editorial/PeriodsGates.tsx:175`, a real nest. Zero waivers.
False positives 0 of 1; under 5 warnings, so f18's hook is not worth building.

## Verification

- `pnpm test:unit --run no-nested-card` passes; the namespace portal case
  fails on the rule before the fix.
  Actual: 26 tests passed; on the old rule 1 failed (the `UI.Dialog.Portal`
  case) and 25 passed.
- The built plugin, run over the seven repositories again, still reports
  exactly the one warning, with more than zero files linted and no parse error
  per repository. The Resolution records each SHA, files linted, parse errors
  and files with a `Card`.
  Actual: with the fixed build, one warning (`PeriodsGates.tsx:175`), 127 to
  825 files per repository, 0 parse errors.
- `relais programme check docs/programmes/follow-ups` exits 0.
  Actual: exit 0.

## Implementation review

- implementation-review: approve-with-changes; both fixed (actual results added, status done). 104k, 38 s.
- lang:typescript: approve; no findings. 65k, 24 s.

## Full reviews (reference)

- backend: approve-with-changes, 4 findings (3 accepted, release step rejected), 47k, 47 s; round 2 approve, 1 low carried (count only the greenrack `Card`).
- lang:typescript: approve-with-changes, 2 findings accepted, 42k, 46 s; round 2 approve.
- tui: approve-with-changes, 1 low (warning command needs `npx`), rejected as outside the ticket, 39k, 38 s; round 2 approve.
- unix: approve-with-changes, 1 low accepted, 37k, 25 s; round 2 approve.
- codex: not run; the change is a test addition and a few lines of one rule.

<!-- panel: repos=greenrack adds= reviewers=backend,lang:typescript,tui,unix body-sha=da4d39cbdea1 -->
