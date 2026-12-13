# Full reviews: Tooltip stays visible near a clipping edge

All seats ran on sonnet. Round 2 resumed each seat with the new plan block.

## Round 1

- backend: approve-with-changes (19k tok, 23 s). Findings: 1 first-render/measure unspecified (accepted); 2 off-screen trigger (accepted: hidden); 3 non-observable verification lines (accepted); 4 non-hoverable note (accepted); 5 no observability needed.
- lang:typescript: approve-with-changes (23k, 28 s). 1 layer vs raised Popover/Menu (accepted as `layers.popup`; elementFromPoint story dropped, pointer-events none); 2 red assertion must be viewport/Main, fixed, not in Main (accepted); 3 coords state + popupPosition (accepted); 4 waitFor and timer cleanup (accepted); 5 ref on html.div (rejected: Popover does it); 6 both-axis clamp and oversized popup (accepted).
- react: approve-with-changes (20k, 23 s). 1 content re-measure, Escape scope (accepted; Escape a non-goal); 2 anchor ref (rejected: stated); 3 document guard + bail-out (accepted); 4 wide-popup clamp case (accepted); 5 popupPosition style (accepted); 6 role queries (accepted).
- ui-design: approve-with-changes (17k, 19 s). 1 first-paint jump (accepted); 2 offset/margin from tokens (accepted: SPACING_PX.xs); 3 scrolled-out trigger (accepted: viewport only); 4 content change + listener cleanup (accepted); 5 rect-based story checks (accepted); 6 review placeholder (rejected: filled at the end).
- unix: approve (16k, 16 s). 1 timer/listener cleanup (accepted); 2 off-screen hide as non-goal (rejected: others asked to hide).
- tui: approve-with-changes (16k, 14 s). 1 hide off-screen (accepted); 2 Escape dismissal (rejected for this ticket; follow-up); 3 aria-describedby / fallback (rejected: covered); 4 timer cleanup (accepted); 5 max-width wrap (accepted).

## Round 2 (carried into implementation)

- backend: approve-with-changes (28k, 15 s). A keep listeners tied to `open` so the popup returns after a scroll back (carried); B, C, D wording (carried: Goal says Tooltip dir plus a layers comment; code-review reason; taller-than-viewport case).
- lang:typescript: approve-with-changes (29k, 12 s). 7 SPACING_PX from keys (carried; keys.ts:23 exports it); 8 short text stays one line, measure after styles (carried); 9 off-screen check in update() (carried).
- ui-design: approve (22k, 8 s). Notes: tooltip-under-popover dependence; calc is a literal.
- react: approve (25k, 12 s). Notes: placed flag; SPACING_PX export.
- unix: approve (21k, 9 s). 3 clipped-but-in-viewport trigger (known limit, as Popover).
- tui: approve (21k, 8 s). Story asserts `toBeVisible` after hover (carried).

codex: not installed.

## Codex (final review)

- codex: approve-with-changes. 1 [high] unit test outside the unit project's include (applied: `packages/ui/test/tooltip-position.test.ts`); 2 [high] "inside Main's rect" contradicts a portalled popup (applied: visible, viewport, fixed, not in Main, own clipping ancestors); 3 [medium] `overflow-wrap: anywhere` for unbroken strings (carried into implementation).

## Final binding

- backend re-ran after Codex: A (keep mounted, visibility hidden) raised as a blocker, applied with B-D; then approve on the final body.
- lang:typescript approve-with-changes (nothing open), react, ui-design, unix, tui approve on the final body. Carried: off-screen story asserts `not.toBeVisible()`, not DOM absence.
