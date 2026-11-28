---
status: active
branch: prog/follow-ups/f128-greenrack-drawer-exit-complete
repos: [greenrack, decisions]
adrs: []
plan-id: p-01M8J32GZX3PPXKFY3H9DE7PYC
---

# f128: Drawer reports the end of its exit too

## Review panel

👉 **Decide:** none — approve if Drawer gets Dialog's `onExitComplete` through one shared helper.
📍 greenrack, decisions · 3 phases · 1 release · next: Phase 1, failing stories then the helper. Panel: backend, lang:typescript, react, ui-design, tui, unix (all opus).
**Changed by review:** the outside-close story closes from inside the panel (focus rule); `adds=contract`; both callbacks kept in refs.
**Verdicts:** round 1: 5 approve-with-changes, 1 approve; round 2: 7 approve, backend approve-with-changes; 7 carried (line cites, modal story asserts order only, nothing-stories end with a one-call check, `Pane.Root` typed usage, the helper as home for later overlays); remove 0, merge 0.

## Goal

`Dialog.Root` has had `onExitComplete` since 7.1.0: called once per finished
exit, after focus is back, so an owner can unmount without losing the focus
hand-back. `Drawer.Root` has the same gap: when a controlled `open` turns
false the exit plays and the owner is told nothing. Drawer gets the same
prop, and the ref-plus-fire pattern moves into one helper that web and native
Dialog and Drawer all use (the t14 architect's note).

## Picture

```
 open -> false ----> exit plays ----> present -> false
                                         |
                       useExitComplete(present, cb, returnFocus)
                                         |
                          returnFocus() -> cb()   once per exit
 Dialog web   returnFocus = previous focus .focus()
 Dialog native            = focusForAccessibility(trigger)
 Drawer web   focus return is the non-modal Portal effect cleanup (runs
              earlier in the same commit); modal never moved focus
 Drawer native            = focusForAccessibility(trigger)
```

The helper owns the order: focus back first, then the owner's notice, once per exit.

## Non-goals

- No change to when `onOpenChange` fires, nor to Dialog's behaviour.
- No new focus handling for a modal web Drawer: it never moves focus in, so
  there is nothing to hand back; `onExitComplete` still fires after its exit.
- `DetailPanel` (`closeNotice: 'at-once'`) is not touched.

## Code review

- greenrack: react, lang:typescript (backend left out: no server code; unix, tui left out: `greenrack Drawer` gains one prop row, no new command, flag or exit code; ui-design left out: nothing renders differently)
- decisions: none — markdown only (the ticket Resolution)

## Behaviour

- `packages/ui/src/shared/useExitComplete.ts` (new):
  `useExitComplete(present, onExitComplete, returnFocus?)`. It keeps the
  latest `onExitComplete` and `returnFocus` each in a ref (so a new function each render does not matter; the firing effect depends on `[present]` only, and the ref-updating effect is declared before it, so a callback replaced in the closing commit is the one called)
  and, in an effect on `present`, when `present` goes true to false, calls
  `returnFocus?.()` then `onExitComplete?.()`, once. It never fires for a
  mount with `present` false, nor for an exit cancelled by a reopen (that
  never reaches `present` false). One `.ts` file serves web and native.
- `Dialog.tsx` and `Dialog.native.tsx` drop `onExitCompleteRef` and the exit
  branch and call the helper; focus return is passed as `returnFocus`. Web
  Dialog keeps its open branch, `wasOpenRef` and `previousFocusRef` (the open
  branch reads them); its `returnFocus` reads and clears `previousFocusRef`. Behaviour
  unchanged (the existing three Dialog stories stay green).
- `Drawer.Root` (web and native) takes `onExitComplete?: () => void` in
  `DrawerRootBaseProps` with the same doc as Dialog: called once per finished
  exit, after focus is back; an inside close runs `onOpenChange(false)` first;
  an outside close calls only `onExitComplete`; not called for an exit
  cancelled by a reopen. Web Root calls the helper with no `returnFocus` (the
  non-modal focus return is the Portal effect's cleanup, which runs earlier
  in the same commit). Native Root passes its `focusForAccessibility` call.
- `Drawer.meta.ts` documents the prop with Drawer's own wording: after focus is back on the opener, and for a modal web Drawer (which never takes focus) simply after the exit; the registry is regenerated first
  (`pnpm greenrack:registry`) before any preview or browser check.
- Changeset: `@greenharness/greenrack-ui` minor (a new prop on `Drawer.Root`, and on `Pane.Root` where its props derive from Drawer's).

## Phases

- [x] Phase 1 — failing stories, then the code. Stories in
      `packages/ui/src/components/Drawer/DrawerExitComplete.stories.tsx`:
      `UnmountOnExitCompleteOutside` (the controlled `open` set false by an owner Button inside the panel, so focus is still in the pane; a page button outside keeps its own focus under the non-modal rule at Drawer.tsx:229-230), `UnmountOnExitCompleteEscape`
      (`onOpenChange(false)` then `onExitComplete`), `ReopenMidExitReportsNothing`,
      each on a non-modal drawer, the callback recording `document.activeElement === opener` and the play asserting it true (focus is back before the notice), plus
      the modal variant of the Escape one; in
      `packages/ui/src/shared/useExitComplete.stories.tsx` the helper alone:
      fires once per exit, `returnFocus` before the callback, the latest
      callback wins, no fire on a mount with `present` false. All fail with the
      call removed (the helper stubbed to a no-op). Then
      `packages/ui/src/shared/useExitComplete.ts`, its four call sites
      (`packages/ui/src/components/Dialog/Dialog.tsx`, `Dialog.native.tsx`, `packages/ui/src/components/Drawer/Drawer.tsx`, `Drawer.native.tsx`),
      `packages/ui/src/components/Drawer/useDrawerRoot.ts` (the prop type), `Drawer.meta.ts`, the registry and
      `.changeset/drawer-reports-end-of-exit.md`.
- [ ] Phase 2 — verify, land, release: the new stories plus
      `packages/ui/src/components/Drawer/DrawerNonModal.stories.tsx` and
      `packages/ui/src/components/Dialog/Dialog.stories.tsx` in Chromium (through `greengate slot run`), `tsc`,
      `typecheck:native`, lint. Preview: no pixel change (`evidence:` below).
      PR merged on green, then a greenrack minor release with `tag-release`.
- [ ] Phase 3 — close the ticket (decisions): f128 Resolution,
      `status = "closed"` in `docs/programmes/follow-ups/f128-greenrack-drawer-exit-complete.md`, and its Decisions-so-far line in `docs/programmes/follow-ups/map.md`.

## Preview

evidence: no pixel changes. The prop only reports an event; the story play
tests check it in Chromium.

## Verification

Observed on the pushed tree (commits `fd7b017e`, `27d06c43`).

- Helper stubbed to a no-op, before the code: `DrawerExitComplete` 4 of 4 failed and `useExitComplete` `FocusThenNoticeOncePerExit` failed (5 failed, 1 passed: the closed-mount story, whose later-exit assertion was added afterwards).
- Real helper: `packages/ui/src/components/Drawer`, `Dialog`, `Pane` and `packages/ui/src/shared` story files in Chromium under `greengate slot run`: 12 files, 98 of 98 passed, including the three existing Dialog `onExitComplete` stories and `NonModalFocusMovesInAndBack`.
- Non-modal Drawer, Escape: order `onOpenChange(false), onExitComplete`, opener focused when it fires, count 1. Owner close from inside the panel: `Order: onExitComplete`, opener focused. Modal Escape: order and count 1. Reopen mid-exit: 0 calls, then 1 after a full close. All observed passing in that run.
- `tsc` on the ui package: exit 0. `typecheck:native`: exit 0 (after `Dialog.native.tsx` gained its import). `eslint` on `shared`, `Drawer`, `Dialog`: no findings; prettier clean; the pre-commit gate passed 29 checks on both commits.
- Native files: types and review only (no native runtime test exists).

## Implementation review

- implementation-review: round 1 approve-with-changes (Phase 1 unticked, Verification without observations, a 50 ms wait: all fixed); delta approve-with-changes, only the two plan-record items it could not see (done here), the wait fix confirmed; candidate `70cabebacbe3` fine (`present` is observed state, not a mode flag).
- lang:typescript: approve (2 low: `returnFocus` typing and a comment naming the pinning story; comment added, typing kept as is, `deliberate`). react: approve.
- Carried: a modal web Drawer never moves focus in (own follow-up, filed in the inbox); native paths have no runtime test.

## Decision log

- 2026-11-28 — no swipe-dismiss story: `closeNow` also ends in `present` false, which the helper stories prove; a touch-drag play adds flake for no new branch. `deliberate`.
- 2026-11-28 — the prop is parity with Dialog, as the ticket's first answer; no named Drawer owner needs it yet. `deliberate`.
- 2026-11-28 — one helper hook, with focus return passed in as a callback, because the order (focus back, then notice) differs per site and the helper must own that order, not the callers.
- 2026-11-28 — `useExitComplete` is the home for any later overlay that gains `onExitComplete`; Popover, Select and Combobox native keep their own close-time focus return until one does. `deliberate`.
- 2026-11-28 — `plan-review record` found no ticket-agent transcript (f132): review findings were applied by hand.

<!-- panel: repos=greenrack,decisions adds=contract reviewers=backend,typescript,react,ui-design,tui,unix,architect,po body-sha=bfee7a5d142f -->
