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
After the change the wrap width is the terminal's columns, capped at 88:
`const cols = process.stdout.columns; cols && cols > 0 ? Math.min(cols, 88) : 80`.
A terminal narrower than 88 columns gets lines that fit it; a stdout that is
not a terminal, or that reports 0 columns, gets 80.

## Non-goals

- `packages/cli/src/catalog.ts` `wrap()` and its `INDEX_WIDTH = 78`: a
  separate function with its own fixed width, outside the ticket. Left as is.
- Lines that no wrap produces: a component header, a prop name row, an
  example line, the USE WHEN and DON'T USE WHEN bullets and the `renderList`
  rows. They still fold on a narrow terminal; "fits 80" holds for `wrap()`
  output only.
- The `COLUMNS` environment variable is not read: the width comes from the
  terminal, else 80. A piped caller cannot set the width yet; revisit if one
  needs to.
- The `hook-user.ts` `clip()` at its own `WIDTH`.

## Code review

- greenrack: lang:typescript, unix (tui left out: the CLI prints plain text, no interactive screen)

## Behaviour

- `wrap()` takes its default width from the terminal when it is evaluated, so
  a test that sets `process.stdout.columns` to 80 sees 80.
- At 80 columns no wrapped description line exceeds 80 characters, unless a
  single word is longer than the width (words are never split).
- At 120 columns the wrapped lines stop at 88, as before.
- Piped output (no `columns`) wraps at 80, not 88. This is a visible change
  for scripts that capture the output. The PR description records this
  compatibility change and the TTY-versus-pipe difference.

## Phases

- [ ] Phase 1 — the width and its test: `packages/cli/src/format.ts` and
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
  piped output moves from 88 to 80) stays green.
- Phase 2: after the release tag, the release workflow's `conclusion` reads
  `success`; `npm view @greenharness/greenrack-cli version` shows the released
  version; `npm pack @greenharness/greenrack-cli@<version>` into a fresh empty
  directory, and `package/dist/format.js` contains `columns`.

## Outcome

Filled when the plan closes.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,tui,unix,codex body-sha=f27f66a776c5 -->
