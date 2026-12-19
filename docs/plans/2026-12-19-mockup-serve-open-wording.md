---
status: done
ticket: greenrack:follow-ups/f422-mockup-serve-open-wording
branch: prog/follow-ups/f422-mockup-serve-open-wording
repos: greenrack
adrs: none
plan-id: p-01MA6M2E8Q6DXWQBD4ZC28FPND
---

# Name both accepted open shapes in the mockup skill and plan

## Review panel

👉 **Decide:** none — approve if the skill text names both accepted open shapes with their limits.
📍 greenrack · 4 phases · next: Phase 1, the old plan's Goal. Panel: backend, typescript, tui, unix (all sonnet); codex (gpt-6-astra).
**Changed by review:** the register shape now needs `cd … &&` or alone, and `opened: true` with a `page` (Codex, checked against `page_open.rs`).
**Verdicts:** round 1 four approve-with-changes; round 2 four approve; codex approve-with-changes, applied and re-reviewed by backend; 4 carried; words 267 → 390 (×1.46, wording exempt).

## Goal

f421 (greenrack#345) decided that `mockup serve` takes no `--open`: opening
stays the caller's step, run as `greenbelay open '<url>'`. greenbelay's
`ask-unopened-page` rule (`opened_keys` in greenbelay's
`crates/greenbelay-guard/src/page_open.rs`) accepts two shapes as showing a
page:

1. a session Bash call that is `greenbelay open <target>`, alone or after one
   `cd … &&`;
2. a session Bash call that is `greenbelay preview register … --open`, alone or
   after one `cd … &&`, whose result reports `opened: true` and a `page`; that
   page counts as shown.

The README already names both. Two lines still name only the first:
`docs/plans/2026-12-16-mockup-serve-open.md` (its Goal) and the skill text in
`packages/cli/src/skill-template.ts` and its generated
`packages/cli/skills/greenrack-mockup/SKILL.md`. This plan makes those lines
match what the rule accepts. No behaviour changes.

## Phases

- [x] Phase 1 — name both shapes in the Goal of `docs/plans/2026-12-16-mockup-serve-open.md`, as above.
- [x] Phase 2 — in `packages/cli/src/skill-template.ts` (about lines 112–114), the sentence naming `ask-unopened-page` drops "as its own Bash call" and "counts only that call" and names both shapes. The text reads: a session Bash call of `greenbelay open '<url>'` or of `greenbelay preview register … --open` counts the page as shown, when it is alone or after one `cd … &&` (not after `;` or `|`); for `preview register` the page counts only when its result reports `opened: true`; an opener the server spawns is not seen. Every backtick in it is written `\`` as in the surrounding template literal.
- [x] Phase 3 — regenerate `packages/cli/skills/greenrack-mockup/SKILL.md` with `pnpm -F @greenharness/greenrack-cli run skill:generate` (no hand edit). The skill-template drift test fails before regeneration and passes after.
- [x] Phase 4 — close the ticket `docs/programmes/follow-ups/f422-mockup-serve-open-wording.md` with `status = "closed"`, a Resolution, and a `gist:` line.

## Verification

- `grep -n "counts only" packages/cli/src/skill-template.ts packages/cli/skills/greenrack-mockup/SKILL.md`
  returns nothing.
- `grep -c "preview register" packages/cli/src/skill-template.ts packages/cli/skills/greenrack-mockup/SKILL.md`
  prints at least 1 for each file.
- `git diff --stat` touches only the four files above, this plan file and
  the regenerated output of `skill:generate`.
- `pnpm -F @greenharness/greenrack-cli test` passes, including the
  skill-template drift test.
- `relais programme check docs/programmes/follow-ups` exits 0.

## Code review

- greenrack: none — docs and generated skill text only, no code path changes; the generated text is guarded by the skill-template drift test.

## Implementation review

- implementation-review (opus), round 1 at tree 755154b6: approve-with-changes, 5 findings; Phase 2 kept "as its own Bash call" and lacked the `;`/`|` limit (fixed in 9db34779, regenerated); phases unticked, stat and drift-test claims wrong (fixed here).
- implementation-review (opus), delta at tree 4fb53f55 (interdiff from 70d8f495): approve; SKILL.md checked against the template by reading, not byte for byte; one plan-only nit (the stat line), fixed here.

## Full reviews (reference)

- backend (sonnet): round 1 approve-with-changes (3 low); round 2 approve; delta after Codex approve.
- typescript (sonnet): round 1 approve-with-changes (medium, 2 low); round 2 approve.
- tui (sonnet): round 1 approve-with-changes (medium, 2 low); round 2 approve; delta approve.
- unix (sonnet): round 1 approve-with-changes (2 low, 1 rejected); round 2 approve; delta approve.
- codex (gpt-6-astra, high): approve-with-changes, two accuracy points on the register shape, applied.
- Carried into implementation: a `grep -c "opened: true"` check on both files (backend, tui, unix); `grep -L "preview register"` instead of `grep -c` (tui, typescript); Phase 3's drift-test claim, to confirm on the run (codex).

## Verification results

- `relais programme check docs/programmes/follow-ups`: exit 0.
- `git diff --stat origin/main`: the old plan (Goal), the template, the generated SKILL.md, the ticket and this plan (commits d855f97a, 20961c62, 70d8f495, 9db34779, 0eecf94b on the branch).
- `grep -c "opened: true"`: 1 in `skill-template.ts`, 1 in `SKILL.md`.
- `grep -L "preview register"` on both files: nothing listed, so both contain it.
- `grep -n "counts only"` on both files: no match.
- `pnpm -F @greenharness/greenrack-cli test`: exit 0 before and after `skill:generate`. A regression check only: it does not guard this text.
- Correction to Phase 3: the drift test did NOT fail before regeneration (the test passed on the edited template with the old `SKILL.md`), so it does not guard this text. The regeneration was run (`skill:generate`, exit 0) and its output is what the diff shows; the claim in Phase 3 is wrong and is recorded here, not edited into the reviewed body.

<!-- panel: repos=greenrack adds= reviewers=backend,lang:typescript,tui,unix body-sha=4e7dc02f446f -->
