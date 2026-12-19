---
status: active
ticket: greenrack:follow-ups/f441-listbox-native-group-heading-style
branch: prog/follow-ups/f441-listbox-native-group-heading-style
repos: greenrack
adrs: none
plan-id: p-01MA7GQAKQM44C0CY17G9W9X97
---

# Give the native Listbox group heading its own style

## Review panel

👉 **Decide:** none — approve if the native heading copies the web tokens and the test and simulator check pass.
📍 greenrack · 1 PR · the Listbox heading style and its test · next: verify on the iOS simulator, then implementation review. Panel: backend, react, typescript, rust, architect, po, unix, tui, ui-design, game-ux, ux-research (all sonnet).
**Changed by review:** a native test file; a cross-referencing comment in each style file; measurable simulator criteria and an Outcome section; a contrast check.
**Verdicts:** round 1: 8 approve-with-changes, 3 approve (rust, unix, tui); round 2: 7 approve-with-changes (backend, react, typescript, po, game-ux, ui-design, ux-research), 4 approve (rust, unix, tui, architect); words 328 → 298 (×0.91); a five-person hallway test rejected (no agent can run it).
**Carried into implementation:** a header-role assertion in the native test (game-ux, high); the two-group VoiceOver fixture (game-ux, medium); the contrast figures recorded under Outcome (backend, medium).

## Goal

The native `Listbox.Group` heading reuses the muted, centred empty-message
style (`sheetStyles.empty`), so a heading and an empty message look alike.
The native heading takes the web heading's tokens (`groupLabel` in
`styles.css.ts`): small, muted, left aligned.

## Scope

- `packages/ui/src/components/Listbox/native.css.ts`: a `groupLabel` style
  from the web tokens (`fontSizeXs`, `fontFamily`, `textMuted`, `xs`/`md`
  padding), default alignment.
- `packages/ui/src/components/Listbox/Listbox.native.tsx`: `Group` renders its
  heading with `sheetStyles.groupLabel`.
- A comment in each style file naming the other.
- Not in scope: `Empty`, the web Listbox, tokens.

## Phases

1. Add `groupLabel` to `packages/ui/src/components/Listbox/native.css.ts` and
   use it in `Group` in `packages/ui/src/components/Listbox/Listbox.native.tsx`.
2. Check the iOS simulator, light and dark, and record it under Outcome.

## Verification

- `packages/ui/test/listbox-native-group-heading.test.ts` passes: the native
  `groupLabel` equals the web one key by key, has no centring, and `Group`
  uses `groupLabel`, not `empty`. It fails against the pre-change `Group`.
- `pnpm --filter @greenharness/greenrack-ui typecheck` stays green.
- `textMuted` on the sheet background is at least 4.5:1 in light and dark
  (WCAG 1.4.3). If not, the heading uses `textSubtle`.
- iOS simulator, light and dark, on a fixture with two groups: the heading is
  left aligned, small and muted; the empty message stays centred with its own
  padding; with VoiceOver on, each group heading is announced once (VoiceOver deferred to the fold, see Outcome).

## Outcome

- Test: `listbox-native-group-heading.test.ts` 3/3 pass. Its failure against the
  pre-change `Group` was not run in this session.
- Contrast (computed from token values, WCAG 1.4.3, threshold 4.5:1): `textMuted`
  on `bg` 8.84 dark, 8.86 light; on `bgCard` 8.03 dark, 8.13 light. All pass, so
  the `textSubtle` fallback is not needed.
- Simulator: iPhone 17 Pro, iOS 26.5, two-group fixture, light and dark: the heading is
  left aligned, small and muted; the empty message stays centred. Captures:
  `docs/programmes/follow-ups/assets/f441-native-group-heading-{light,dark}.png`.
  VoiceOver was not run.
- Typecheck: `pnpm run typecheck` passed in the pre-commit gate on the
  committed tree (26 checks passed). A separate run queued behind the host
  slots (exit 75), so this result is the gate's.
- Carried from review, not done in this change: a header-role assertion in the
  native test, and the VoiceOver check of two group headings. Leftover for the
  fold: both.

## Implementation review

- `approve-with-changes` (implementation-review, opus): the blocking finding (the simulator check not run) is resolved: Phase 2 was first moved to a follow-up, then run and recorded under Outcome; the medium findings are recorded here.
- `approve-with-changes` (lang:typescript, sonnet): the source-slice third test is kept as a structural guard, anchored on the exact `html.div style={sheetStyles.groupLabel}`; deliberate: a render harness is heavier than the change. Recorded `deliberate: structural guard`.
- `approve` (react, sonnet): no change needed; the VoiceOver double-announce check stays with the follow-up.

## Non-goals

- No new token. No change to the web heading or `Empty`.
- Native group labelling stays `aria-label`; web uses `aria-labelledby`.

## Code review

- greenrack: react, lang:typescript (ui-design left out: the heading copies the web tokens exactly, no new design decision)

## Decision log

- No shared style module: each platform keeps its own file, and each file
  names the other in a comment, so the duplicated tokens stay in step.
- The heading keeps muted colour and no extra weight, matching the web.

## Browser check

none: the change is native only (`Listbox.native.tsx`, `native.css.ts`). The
native heading renders in the iOS simulator, which no headless browser serves.
The web Listbox is unchanged, and its tokens are checked by the unit test.

## Full reviews (reference)

Round 1 and round 2 verdicts, by seat, are in the ledger (`greenbelay plan-review record`). Full findings are in the approval thread, not repeated here.

<!-- panel: repos=greenrack reviewers=backend,react,lang:typescript,lang:rust,architect,po,unix,tui,ui-design,game-ux,ux-research body-sha=d0e9befbe3c1 -->
