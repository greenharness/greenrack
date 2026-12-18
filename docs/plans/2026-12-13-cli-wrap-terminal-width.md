---
status: active
branch: prog/follow-ups/f165-greenrack-cli-wrap-80-columns
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/f165-greenrack-cli-wrap-80-columns
plan-id: p-01M9PQ04FAGBBZ8NPFKFACT6ZC
---

# greenrack's CLI wraps to the terminal's width

## Review panel

👉 **Decide:** approve the 290 words the review added (×1.59 of the reviewed 490); the rule asks for a call past ×1.25, and the additions are checks, not scope.
📍 greenrack · 2 phases · 1 PR · 1 release · next: Phase 1. Panel: backend, lang:typescript, tui, unix (sonnet), codex (gpt, high).
**Changed by review:** no changeset (`.changeset/` is read by nothing); the piped-output width change recorded for the PR; a reported 0 columns falls back to 80.
**Verdicts:** round 1 and 2: four approve-with-changes; Codex approve-with-changes; final backend approve; remove 0, merge 0; words 490 → 781 (×1.59).
📄 Full reviews: [2026-12-13-cli-wrap-terminal-width.reviews.md](2026-12-13-cli-wrap-terminal-width.reviews.md)

## Picture

none: one default parameter and one test, with no flow or structure to draw.

## Goal

`packages/cli/src/format.ts` `wrap()` breaks prose at 88 columns, wider than
an 80-column terminal, so a description printed by `greenrack <Name>` or
`greenrack <recipe>` runs past the right edge and folds onto a second row.
After the change the wrap width is the terminal's columns, capped at 88; when
stdout reports no columns, the `COLUMNS` environment variable (a positive
integer, capped at 88) is read; with neither, 80:
`cols > 0 ? min(cols, 88) : COLUMNS > 0 ? min(COLUMNS, 88) : 80`.
A terminal narrower than 88 columns gets lines that fit it; a stdout that is
not a terminal and has no usable `COLUMNS` gets 80.

## Non-goals

- `packages/cli/src/catalog.ts` `wrap()` and its `INDEX_WIDTH = 78`: a
  separate function with its own fixed width, outside the ticket. Left as is.
- Lines that no wrap produces: a component header, a prop name row, an
  example line, the USE WHEN and DON'T USE WHEN bullets and the `renderList`
  rows. They still fold on a narrow terminal; "fits 80" holds for `wrap()`
  output only.
- Display width of wide characters is not measured: `wrap()` counts UTF-16
  code units. Checked against `packages/cli/registry.json`: the component and
  prop descriptions it wraps hold ASCII plus single-column symbols (`—`, `–`,
  `…`, `›`, `→`, `↔`, `≥`, `≤`, `’`), no CJK and no emoji (the only emoji are
  in the rules guide text, which this wrap does not touch).
- The `hook-user.ts` `clip()` at its own `WIDTH`.

## Code review

- greenrack: lang:typescript, unix (tui left out: the CLI prints plain text, no interactive screen)

## Behaviour

- `wrap()` takes its default width from the terminal when it is evaluated, so
  a test that sets `process.stdout.columns` to 80 sees 80.
- At 80 columns no wrapped description line exceeds 80 characters, unless a
  single word is longer than the width (words are never split).
- At 120 columns the wrapped lines stop at 88, as before.
- `COLUMNS` (a positive integer, capped at 88) sets the width when stdout reports no columns; the terminal's own width wins over it.
- Piped output with no `COLUMNS` wraps at 80, not 88. This is a visible change
  for scripts that capture the output. The PR description records this
  compatibility change and the TTY-versus-pipe difference.

## Phases

- [x] Phase 1 — the width and its test: `packages/cli/src/format.ts` and
      `packages/cli/test/format.test.ts`; one commit. The PR description records
      the terminal-width behaviour and the piped-output change. No changeset: this
      repository has no Changesets automation (`.changeset/` is read by nothing).
- [ ] Phase 2 — the release: after the PR merges, ship the merged change in the
      next greenrack release, cut with the `tag-release` skill (the ticket's
      answer: "a greenrack release carries it"). The release tag must contain the
      fix. `.github/workflows/release.yaml` derives package versions from the tag
      at publish time; it does not generate a CLI changelog or commit versions back.

### 🧑 Your steps

No steps for the person: the release is a plan outcome the agent carries.

## Decision log

- 2026-12-18 — review round 3 reversed the Non-goal "COLUMNS is not read": the unix profile cites cli.env.honour-the-standard-variables, and a piped caller otherwise cannot set the width. The terminal still wins over COLUMNS; non-numeric or zero values are ignored.
- 2026-12-13 — the ticket's proposed formula, `Math.min(process.stdout.columns ?? 80, 88)`,
  changed to treat a reported 0 as unknown (`cols && cols > 0`): a TTY that
  reports 0 columns would otherwise wrap one word per line (review round 1).
  The 88 cap keeps wide terminals at today's measure.
- 2026-12-13 — a 40-column floor, proposed in review round 1, rejected: it
  would print lines wider than the terminal they are meant to fit. A narrow
  terminal wraps at its own width; a word longer than that stays whole.
- 2026-12-13 — the test restores `process.stdout.columns` in `afterEach` from
  its saved descriptor (or deletes it when there was none), so a stub does
  not leak into other suites.

## Verification

- Phase 1: stdout columns undefined with `COLUMNS=60` → widest line 55 (seven-letter words: seven fill 55, eight would make 63); `COLUMNS` `wide`, `0`, ` 80` or empty → 79; stdout columns 120 with `COLUMNS=40` → 87 (the terminal wins).
- Phase 1: `pnpm exec vitest run --project=unit packages/cli/test/format.test.ts`
  with `process.stdout.columns` stubbed to 80 → a rendered component whose
  description is longer than 80 columns: every description line ≤ 80
  characters, and the text is complete (joined words equal the source). The
  fixture uses no word longer than the width.
- Phase 1: the same description with columns stubbed to 120 → the longest
  description line is ≤ 88 and more than 80, so the 88 cap holds. The fixture
  uses fixed-length words so a line of 81 to 88 characters is guaranteed.
- Phase 1: a prop description (indent `nameWidth + 4`) at 80 columns → every
  line ≤ 80, no word longer than the width.
- Phase 1: with `process.stdout.columns` undefined, and again stubbed to 0 →
  lines ≤ 80 and not one word per line.
- Phase 1: `pnpm run typecheck` and `pnpm --filter @greenharness/greenrack-cli run build`
  exit 0; `pnpm exec vitest run --project=unit` (the full unit project, since
  piped output moves from 88 to 80) was expected to stay green; it did not on one run (9 load timeouts, none an assertion, reasons below), which does not block: eight pass on a longer timeout; the popover test's own 60 s limit was not met, and its check script exits 0 run directly (36 s).
- Phase 2: after the release tag, the release workflow's `conclusion` reads
  `success`; `npm view @greenharness/greenrack-cli version` shows the released
  version; `npm pack @greenharness/greenrack-cli@<version>` into a fresh empty
  directory, and `package/dist/format.js` contains `columns`.

## Implementation review

- implementation-review (opus), tree 83362c2c: round 1 approve-with-changes (about 55k tokens, 85 s): the placeholder parameter `value` renamed to `columns` (fixed); Phase 1 recorded here (done). Delta approve-with-changes (about 20k, 47 s): the narrow-width test's title named a case it did not run (fixed test-only in 8d1f0d72; no third pass).
- code-review-language (sonnet): round 1 approve-with-changes (about 35k, 35 s): explicit absence in the width type (fixed); the meta cast and the terminal read in the default parameter are deliberate (the plan's design). Delta approve (about 14k, 7 s).
- code-review-unix (sonnet): round 1 approve-with-changes (about 34k, 13 s): a 10-column case (fixed); width follows stdout only, deliberate and named for the PR. Delta approve (about 14k, 7 s).

## Outcome

Phase 1 observed, on `packages/cli` (the 14 tests in `format.test.ts` pass, run on this tree):

- Columns 80: every description line ≤ 80, all words kept. Observed.
- Columns 120: widest description line 87 (the 88 cap holds). Observed.
- Columns read per call, not at import: one test at 80 then 120 gets 79-wide and 87-wide lines. Observed.
- Columns `undefined` and `0`: ≤ 80, spaces kept (not one word per line). Observed; with the old `?? 80` / `Math.min(…, 88)` formula the 0 case fails, so the test catches the bug. Checked by mutation.
- Columns 40: description and indented prop lines ≤ 40, words kept. Observed.
- Columns 10: each fourteen-letter word on its own line, words kept. Observed.
- Prop description at 80: lines ≤ 80; a 69-letter word under a 12-space indent gives the documented 81-column line. Observed.
- `rg -n "\b88\b|wrap\(" packages/cli`: the remaining 88 is the cap in `lineWidth()`; `catalog.ts`'s own `wrap()` (INDEX_WIDTH 78) and generated `registry.json` text are unchanged. Observed.
- `pnpm run typecheck` (the CLI `tsc --noEmit`) and `pnpm --filter @greenharness/greenrack-cli run build`: exit 0. Observed.
- `packages/cli` unit suite (first run): 427 of 428 pass; the one failure, `popover.test.ts` "registry and CLAUDE.md are current", timed out at its 60 s limit under host load.
- Full unit project (`pnpm exec vitest run --project=unit`), run before the COLUMNS change (round 3, which touches `format.ts` and its test only) in this worktree (dependencies installed here, CLI built first because the bin tests need `packages/cli/dist/bin.js`; the first run without the build gave 56 failures, all from the missing `dist/bin.js`): 1058 of 1067 tests pass, 9 fail, all `Test timed out` (eight at the 5 s default, one at the 60 s limit) under parallel load, none an assertion. The eight 5 s timeouts (cli, extension, hook-migrate, skill-migrate tests) pass on rerun with `--testTimeout=120000` (108 of 109 in those five files: the one still failing is the ninth, popover below). The ninth, `popover.test.ts` "registry and CLAUDE.md are current", has its own fixed 60 s timeout; run directly, `build-registry.mjs --check --check-docs` exits 0 (`registry: up to date`, `CLAUDE.md: generated regions up to date`) in 36 s. Not a content failure. `format.test.ts` passes (22 s run); `pnpm run typecheck` exits 0.
- The format tests strip ANSI escape codes before filtering and measuring, so they hold with colour on. Not run with a real TTY, only by reading: `useColor` is fixed at import.
- Round 3 (profile reviews on the rebased tree): `COLUMNS` is now read when stdout reports no columns (unix medium); a test covers 60, a non-numeric value and the terminal winning. The pipe width stays 80 when neither is set, so piped output moves from 88 to 80: state it in the PR.
- Phase 2 (the release) is not run yet: it follows the merge.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,tui,unix,codex body-sha=f27f66a776c5 -->
