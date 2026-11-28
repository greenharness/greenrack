# Full reviews: f152 AppShell page overflow

Round 1 (body 51ce537cc25d, 546 words):

- backend: approve-with-changes. High: ship as minor and check f123's routes. Medium: check computed style and built CSS. Low: vague rows. All accepted.
- typescript: approve-with-changes. Medium: tall content so the sticky check can scroll. Low: state each check's width. Accepted.
- react: approve-with-changes. Medium: assert on the frame; WCAG 1.4.10 ScrollArea advice in the JSDoc. Low: full-bleed children. Accepted.
- ui-design: approve-with-changes. Medium: frame scrollWidth; a CodeBlock must still scroll. Accepted.
- tui: approve-with-changes. High: the JSDoc reaches `packages/cli/registry.json`; regenerate and check. Accepted.
- unix: approve, no findings.

Round 2 (body 9d2d9b8947b6): all six approve. Carried into implementation (low):

- The `AsideBelowBar` row reads "equals `appBarH`"; the story asserts `appBarH + spacing.lg` (85 px) at phone width and `spacing.lg` at desktop.
- The CLI lookup row needs `pnpm --filter @greenharness/greenrack-cli build` first, then the workspace bin, never the published package.
- Nothing else.

codex: not installed.

## Verification, as observed

Observed before the push (2026-11-28, tree d416f828f567):

| input                                                                                 | expected                                                                                                 | actual                                                                                                                                                                              |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PageModeContainsOverflow` on main (375 px frame)                                     | fails: scrollWidth greater than clientWidth                                                              | red: `expected 1456 to be 375` (frame scrollWidth); the other 30 AppShell stories passed                                                                                            |
| same story with the fix                                                               | passes: frame and document scrollWidth equal clientWidth; Main `overflow-x: clip`, `overflow-y: visible` | green, with the Aside at 85 px after scrolling and the CodeBlock still scrolling sideways; AppShell, Aside and Prose files 38 of 38 pass                                            |
| `AsideBelowBar`, `ProseAnchorBelowBar`, `ScrollMainBoundsMain`                        | still pass (Aside top is `appBarH + spacing.lg`, 85 px, not `appBarH`)                                   | pass, in the same 38                                                                                                                                                                |
| `build-registry.mjs --check`                                                          | exits 0                                                                                                  | exit 0 after `pnpm greenrack:registry` (one line, the `scroll` description, changed)                                                                                                |
| Storybook route in a real browser at 390 px (browser-check, isolated context)         | document scrollWidth equals the viewport                                                                 | 390 = 390 on the new story and on `Phone`; `main` computes `overflow-x: clip`, `overflow-y: visible`; screenshots under `/tmp/f152-browser/`; no console error beyond a favicon 404 |
| social-planner `/campaigns`, `/settings`, `/planner` at 390 px with the built package | scrollWidth equals clientWidth                                                                           | not run here: f123's, after the release                                                                                                                                             |

## Deviations from the plan

- `pnpm exec storybook` ran for the browser check; the `npx ... AppShell` row was replaced by the registry `--check` plus a diff of the one registry line (the workspace CLI bin is built by CI, not by this session).
- The fleet pack was re-vendored by its own commit (`chore(adr): refresh the fleet pack`), as worktree-task requires; the hook, not a phase, asked for it.
- The before/after screenshot pair is replaced by the red run (frame 1456 against 375): the new story does not exist on main, so no before page can be shot.

## Implementation review

- implementation-review: approve-with-changes; plan record added here (finding 1 fixed); pack re-vendor deliberate (its own commit); JSDoc "a table" deliberate (covers a consumer's own tables).
- backend: approve-with-changes; changeset already names the ScrollArea step, deliberate.
- lang:typescript: approve; the `!` lookups in the story left as local style (deliberate).
- react: approve. tui: approve; `wrap()` at 88 columns is older than this change (inbox).
- ui-design: approve-with-changes, then approve on a Delta with its full inputs; Tooltip edge clipping and the missing runtime warning deliberate (inbox: Tooltip placement).
