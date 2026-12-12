---
status: active
branch: prog/follow-ups/f152-greenrack-appshell-page-mode-overflow
repos: [greenrack, decisions]
adrs: []
ticket: decisions:follow-ups/f152-greenrack-appshell-page-mode-overflow
plan-id: p-01M8HWE655Z0PSWAXR0J05Z2M7
---

# f152: AppShell page mode contains horizontal overflow in Main

## Review panel

📄 Full reviews: `docs/plans/2026-11-28-appshell-page-overflow.reviews.md`

👉 **Decide:** none — approve if clipping a wide child at Main's edge (a minor release) is the right trade for keeping a sticky Aside.
📍 greenrack, decisions · 2 phases · 2 PRs · next: Phase 1, the failing story. Panel: backend, typescript, react, ui-design, tui, unix (all opus); codex: not installed.
**Changed by review:** a minor changeset, not patch; the registry regenerated for the JSDoc; frame, computed-style and CodeBlock checks added.
**Verdicts:** round 1: 5 approve-with-changes, 1 approve; round 2: 6 approve; 3 carried (the `AsideBelowBar` row is `appBarH + spacing.lg`, 85 px; build the CLI before the lookup row); words 546 → 825 (×1.51), each addition fixes a finding; remove 0, merge 0.

## Picture

```
 before (page, 390 px)      after
 +--------+                   +--------+
 | Main   |==== wide child   | Main   |== clipped at Main
 +--------+  document grows  +--------+  document stays 390
 scrollWidth 501-631         scrollWidth = clientWidth
```

The picture shows a wide child of Main widening the document today, and Main's own edge cutting it after the fix.

## Context

f123 (social-planner) found that with `AppShell` `scroll="page"` at 390 px the wide routes (`/campaigns`, `/settings`, `/planner`) widen the document to 501-631 px. Main already has `minWidth: 0` and the grid column is `minmax(0, 1fr)`, so Main's box is the right width: its visible overflow is what feeds the document's scrollable overflow. The ticket's first idea (`min-width: 0`) is therefore already in the code; the missing piece is containment.

## Decision

Page mode gets `overflowX: 'clip'` on Main, as its own style (`mainPage`), applied when `scroll === 'page'`. Main mode keeps `mainScrolls` (`overflowY: auto`, so its horizontal overflow already scrolls); `clip` beside `auto` would compute to `hidden`, so the two never share a style.

Rejected: `overflow-x: auto` (or `hidden`). It forces `overflow-y: auto`, so Main becomes a scroll container that never scrolls in page mode, and an `Aside` inside Main (sticky, asserted by the `AsideBelowBar` story) would stick to Main instead of the viewport. `clip` creates no scroll container, so sticky survives.

Trade-off, stated in the AppShell JSDoc: with `clip` a wide child's overflow is cut at Main's edge and cannot be reached, so it is not a scroll. A wide child (a table, a code block) scrolls itself; `CodeBlock` and `Table` already do. Any other wide child, or a full-bleed child with a negative margin, must be wrapped by the consumer in a `ScrollArea` (WCAG 2.2 SC 1.4.10). The change is a minor release, because a consumer whose wide content relied on the document scrolling sees it cut. Before adopting, f123 checks each wide child on `/campaigns`, `/settings` and `/planner`.

## Phases

- **Phase 1: the failing story, then the fix.** Story `PageModeContainsOverflow` in `packages/ui/src/components/AppShell/AppShell.stories.tsx` (TEST_ONLY): phone frame (375 px), page mode, a child `sizes.pageXl` wide beside an `Aside`, followed by the `PARAGRAPHS` stack so the document can scroll, and a `CodeBlock` with a long line. Its play asserts: the frame's scrollWidth equals its clientWidth (independent of the test browser's width); the document's scrollWidth equals its clientWidth; Main's computed `overflowY` is `visible` and `overflowX` is `clip`; the Aside still sticks below the bar after scrolling (`appBarH + spacing.lg`); and the `CodeBlock` still scrolls sideways (scrollWidth greater than clientWidth, scrollLeft moves). Run it red on main, then add `mainPage: {overflowX: 'clip'}` to `packages/ui/src/components/AppShell/styles.css.ts`, apply it when `scroll === 'page'` in `packages/ui/src/components/AppShell/AppShell.tsx` (the `scroll` JSDoc names the clip, the ScrollArea advice and the 1.4.10 trade-off), add `packages/cli/registry.json` regenerated with `pnpm greenrack:registry` (the CLI and `greenrack_lookup` print that JSDoc; `node packages/cli/scripts/build-registry.mjs --check` must exit 0), and add a changeset named appshell-page-overflow (minor, `@greenharness/greenrack-ui`). The AppShell, Aside and Prose story files run through `greengate slot run`.

- **Phase 2: the ticket.** Resolution in `docs/programmes/follow-ups/f152-greenrack-appshell-page-mode-overflow.md` (decisions repository) with `status = "closed"`, plus its line in `docs/programmes/follow-ups/map.md`. The release carrying the changeset is the next greenrack release, which this ticket does not cut.

## Verification

Observed before the push (2026-11-28, tree d416f828f567):

| input                                                                                 | expected                                                                                                 | actual                                                                                                                                                                              |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PageModeContainsOverflow` on main (375 px frame)                                     | fails: scrollWidth greater than clientWidth                                                              | red: `expected 1456 to be 375` (frame scrollWidth); the other 30 AppShell stories passed                                                                                            |
| same story with the fix                                                               | passes: frame and document scrollWidth equal clientWidth; Main `overflow-x: clip`, `overflow-y: visible` | green, with the Aside at 85 px after scrolling and the CodeBlock still scrolling sideways; AppShell, Aside and Prose files 38 of 38 pass                                            |
| `AsideBelowBar`, `ProseAnchorBelowBar`, `ScrollMainBoundsMain`                        | still pass (Aside top is `appBarH + spacing.lg`, 85 px, not `appBarH`)                                   | pass, in the same 38                                                                                                                                                                |
| `build-registry.mjs --check`                                                          | exits 0                                                                                                  | exit 0 after `pnpm greenrack:registry` (one line, the `scroll` description, changed)                                                                                                |
| Storybook route in a real browser at 390 px (browser-check, isolated context)         | document scrollWidth equals the viewport                                                                 | 390 = 390 on the new story and on `Phone`; `main` computes `overflow-x: clip`, `overflow-y: visible`; screenshots under `/tmp/f152-browser/`; no console error beyond a favicon 404 |
| social-planner `/campaigns`, `/settings`, `/planner` at 390 px with the built package | scrollWidth equals clientWidth                                                                           | not run here: f123's, after the release                                                                                                                                             |

## Preview

evidence: the story's play test and a browser-check of its Storybook route at 390 px, before and after, filed under attestations; no visible change on a page that did not overflow.

## Non-goals

- Making a wide child scroll inside Main (rejected above: it breaks sticky).
- Changing `scroll="main"`.
- Adopting it in social-planner (f123's branch).

## Code review

- greenrack: backend, lang:typescript, react, ui-design, tui (tui for the regenerated `AppShell` prop text in `packages/cli/registry.json`; unix left out: no flag, stream or exit change)
- decisions: none — markdown only

## Deviations from the plan

- `pnpm exec storybook` ran for the browser check; the `npx ... AppShell` row was replaced by the registry `--check` plus a diff of the one registry line (the workspace CLI bin is built by CI, not by this session).
- The fleet pack was re-vendored by its own commit (`chore(adr): refresh the fleet pack`), as worktree-task requires; the hook, not a phase, asked for it.
- The before/after screenshot pair is replaced by the red run (frame 1456 against 375): the new story does not exist on main, so no before page can be shot.

## Implementation review

Round 2, on the tree rebased onto main (2026-12-12); no code changed.

- implementation-review: approve, no findings.
- backend: approve-with-changes; minor release for the page default is deliberate (plan decision, f123 migrates consumers); `setWidth` before `try` is synchronous, deliberate.
- lang:typescript: approve-with-changes; `!` and casts match the file's own stories, deliberate; two-way ternary on a two-member union, deliberate.
- react: approve-with-changes; `data-wide` and `pre` lookups kept, deliberate (CodeBlock exposes no role); clip and focus is covered by the JSDoc ScrollArea advice.
- tui: approve; SC 1.4.10 wording and the changeset clause left as written, deliberate.
- ui-design: approve-with-changes; Tooltip edge clipping and no runtime warning deliberate (inbox: Tooltip placement); brief inputs were the generated profile brief.

<!-- panel: repos=greenrack,decisions adds=ui reviewers=backend,typescript,react,ui-design,tui,unix body-sha=9d2d9b8947b6 -->
