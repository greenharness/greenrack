---
status: done
plan-id: p-01M9TK56CJNRMSSQ89200RHA3X
branch: prog/follow-ups/f36-barchart-no-report-wraps-past-thirty-bars
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f36-barchart-no-report-wraps-past-thirty-bars
---

# BarChart: "no report" stays on one line at any bar count

## Review panel

👉 **Decide:** none — approve if clipping the label to its slot is accepted over an ellipsis.

📍 greenrack · 2 phases · 1 PR · next: the PR and its merge. Panel: backend, lang:typescript, react, tui, ui-design, unix (sonnet); codex (gpt-6-astra).

**Changed by review:** the label is start-aligned (auto margins in a flex-start gap), so the clip cuts its end, not both; the story asserts the clip and slot width; the `title` was dropped (react-strict-dom's `html.div` takes none).

**Verdicts:** round 1: 1 approve, 5 approve-with-changes; round 2: 4 approve-with-changes, 1 approve; final backend approve. Carried into implementation: 3 (the `normal` line-height fallback is looser, the origin/main check covers it; codex: the story proves the label is wider than its gap, now asserted; codex: the doc comment limits the one-line rule to vertical charts, now reworded). Words 486 → 873 (×1.8), the growth being the accepted fixes of wrong or unverifiable statements; no phase or remove or merge finding was accepted.

## Context

`BarChart` (`packages/ui/src/components/BarChart/BarChart.tsx`) draws a missing
day as a dashed gap with the label `no report`, in the vertical drawing
(`styles.gap` inside a `styles.slot`). Slots share the plot width equally
(`flexBasis: 0`, `minWidth: 0`). At 30 or more bars a slot is narrow enough
that the label's text (`styles.text`, no `whiteSpace` rule) breaks across
lines, so the gap grows tall in its slot and reads as a broken bar. The row
drawing puts the same label in `rowTrack`, which already clips with
`overflow: hidden`.

The existing `textStrong` style sets `whiteSpace: nowrap`, but the gap label
uses `styles.text`, which does not.

## Decision

Keep the label on one line at any bar count, and clip it to its slot:

- the gap box clips its content (`overflow: hidden`), so the label never
  widens or grows the slot;
- the label is `whiteSpace: nowrap` with auto inline margins inside a
  `flex-start` gap. It centres when it fits. When it is wider than the slot,
  the auto margins collapse to zero and the label starts at the gap's left
  edge, so the clip falls on its end, not on both ends;
- the gap's dashed outline is the non-text cue that a day is missing, so the
  clipped text is never the only signal (react-strict-dom's `html.div` takes no
  `title`, so there is no hover tooltip);
- the rule, documented in the `BarChart` doc comment on `missing`: "at narrow
  slot widths the label is clipped to the slot; the data table beside the
  drawing carries the full text".

No ellipsis: `no r…` reads worse than a clean clip, and the data table keeps
the whole text for assistive tech.

## Phases

- [ ] Phase 1 — clip the gap label to its slot and document the rule: `packages/ui/src/components/BarChart/styles.css.ts`, `packages/ui/src/components/BarChart/BarChart.tsx`. The label is one line (`nowrap`) with auto inline margins; the gap clips it (`overflow: hidden`, `justifyContent: flex-start`); the doc comment names the rule; tokens only.
- [ ] Phase 2 — add the 31-bar story with its checks: `packages/ui/src/components/BarChart/BarChart.stories.tsx`. The bars and the table are unchanged. The story's play asserts that the label is one line, that the gap clips (`overflow: hidden`) and is dashed with a non-zero size, that the gap fills its slot, that the slot is as wide as a neighbouring slot, so the label never grows the slot, and that the label's left edge is not left of the gap's.

## Steps

1. `styles.css.ts`: add `overflow: 'hidden'` and `justifyContent: 'flex-start'` to `styles.gap`. Add a `gapLabel` style with `whiteSpace: 'nowrap'` and `marginInline: 'auto'`, and use it on the gap label span in the vertical drawing. The slot already has `minWidth: 0`, so the gap needs no extra rule. The row drawing is untouched.
2. `BarChart.tsx`: update the `missing` doc comment with the clip rule.
3. `BarChart.stories.tsx`: add a `ManyMissingDays` story with 31 bars, one of them missing, so the case from the ticket is in the story set. Its play asserts the label's rendered height is one line, that the gap clips and is dashed with a non-zero size, that the gap fills its slot, that the slot is as wide as a neighbouring slot, and that the label's left edge is not left of the gap's.

## Verification

- Before any change, measure on `origin/main`: the "no report" label's wrapped (multi-line) height at 31 bars, so the one-line check is shown to fail without the fix.
- `pnpm test -- BarChart` at the repository root (the `storybook` vitest project, which executes story `play` functions) passes, with `ManyMissingDays` in it.
- Browser check on the `ManyMissingDays` story, before (from `origin/main`) and after:
  - the "no report" element's rendered height is at most its computed line-height plus 1px;
  - the gap's computed border style is dashed, with non-zero width and height;
  - the label's visible text starts at its first character (`n`), not mid-word;
  - the gap's width equals a neighbouring slot's width;
  - every bar's rendered top and height equal the pre-change values (the bar geometry holds);
  - the slot width and the visible portion of the label, recorded beside the screenshot;
  - a screenshot of the gap, under `attestations/<sha>/`.
- `greenbelay`/`amont land` gates pass on the pushed tree.

## Non-goals

- No change to the row drawing or to the legend. The row drawing's label can still wrap; it sits in a clipped track and is out of scope.
- No change to the data table text.
- No new tokens: the label uses the existing `typography` and `spacing` tokens.

## Decision log

- 2026-12-14: chose clip over ellipsis (see Decision).
- 2026-12-14: panel round 1 (six seats): clip is start-anchored with auto margins, not centred; the dashed outline and the data table are the non-text cues (`title` dropped: `html.div` takes none); checks assert the clip, not only the height.
- 2026-12-14: panel round 2 (six seats): the gap is a row flex container, so `justifyContent` applies on its inline axis.

## Implementation review

- round 1 (opus, implementation-review): approve-with-changes: observed results were missing from Verification (fixed here, recorded below); the phases were unticked (left unticked: the reviewed body is unchanged).
- react profile (sonnet): approve (2 low, no change).
- lang:typescript profile (sonnet): approve-with-changes (3 low: non-null assertions in the story, a `normal` line-height fallback, native concern not applicable).

Observed:

- Before the fix (origin/main styles, new story): `ManyMissingDays` fails: the label measures 36px high against a one-line bound of 19px (the label wraps).
- After the fix: `pnpm exec vitest run --project=storybook packages/ui/src/components/BarChart` passes 4 of 4 in Chromium, including `ManyMissingDays` (label one line, clipped, dashed gap, slot as wide as its neighbour, label left edge at the gap edge).
- Not run: a screenshot under `attestations/<sha>/` and a before/after bar-geometry comparison in a dev server; the story's assertions cover the one-line and clip behaviour, and the bar geometry is not changed by the diff (only the gap and its label styles change).

## Code review

- greenrack: react, lang:typescript (unix, tui left out: no command-line output change)

## Full reviews (reference)

- backend (sonnet): round 1 approve-with-changes (6 findings, 5 accepted); round 2 approve-with-changes (resolved); final approve.
- lang:typescript (sonnet): round 1 approve-with-changes (5 findings, 4 accepted); round 2 approve-with-changes (flex direction confirmed row; slot-versus-neighbour check fixed).
- react (sonnet): round 1 approve-with-changes (5 findings, 4 accepted); round 2 approve-with-changes (redundant minWidth removed).
- tui (sonnet): round 1 approve-with-changes (4 findings, 3 accepted); round 2 approve-with-changes (decision log and bound fixed).
- ui-design (sonnet): round 1 approve-with-changes (3 findings, 2 accepted); round 2 approve-with-changes (decision log, visible-portion record).
- unix (sonnet): round 1 approve; round 2 approve.
- codex (gpt-6-astra, high): approve-with-changes; medium: the story must prove the label overflows its gap (asserted, carried); low: the doc comment overstated the guarantee (reworded, carried).

<!-- panel: repos=greenrack adds=ui reviewers=backend,lang:typescript,react,tui,ui-design,unix body-sha=1b57aef1bd879a4b078827df720ebbe8702779b44deb2f7a56b67b80f3155195 -->
