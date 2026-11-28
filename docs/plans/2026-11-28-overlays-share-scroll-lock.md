---
status: active
branch: prog/follow-ups/f151-greenrack-drawer-dialog-scroll-lock
repos: [greenrack, decisions]
adrs: []
plan-id: p-01M8HX08FBGCKSR20RPD99N990
---

# f151: Drawer and Dialog share one counted scroll lock

## Review panel

👉 **Decide:** none — approve if a module-level counted lock shared by Drawer and Dialog is the right fix.
📍 greenrack, decisions · 3 phases · 1 release · next: Phase 1, the failing story. Panel: backend, typescript, react, ui-design, tui, unix (all opus).
**Changed by review:** a body reset before each story and a `''` start check; exact red readings; a StrictMode story, a tall filler and a `window.scrollY` check.
**Verdicts:** round 1: 4 approve-with-changes, 2 approve; round 2: 6 approve; 0 carried; words 868 → 952 (×1.10); remove 0, merge 0.
📄 Full reviews: [2026-11-28-overlays-share-scroll-lock.reviews.md](2026-11-28-overlays-share-scroll-lock.reviews.md)

## Picture

```
                 today (each saves, restores)   counted (one lock)
 Drawer opens    save '', set hidden            0 -> 1, save '', hidden
 Dialog opens    save hidden, set hidden        1 -> 2
 Drawer gone     restore ''  (Dialog up!)       2 -> 1, stays hidden
 Escape, Dialog  restore hidden (none open!)    1 -> 0, restore ''
```

Left: closing out of order unlocks the page behind the open Dialog, then
locks it once nothing is open. Right: only the last release restores.

## Goal

A page stays scrollable once its last modal overlay is gone. Today Drawer
and Dialog each save `document.body.style.overflow` when they open and
put the saved value back when they close. When they close out of order,
the page stays at `overflow: hidden`. This happens when a Drawer item closes
the Drawer and opens a Dialog in the same click: the Drawer is still
animating out when the Dialog opens, so the Dialog saves `hidden`, the
Drawer restores `''`, then Escape closes the Dialog and it restores `hidden`.
social-planner's narrow shell hit it at 390 px (f123, "+ Add link"). Both
overlays will take one lock that keeps a count.

## Non-goals

- No change to the React Native files (`Drawer.native.tsx`,
  `Dialog.native.tsx`). They do not touch `body`.
- No scrollbar-gap padding and no iOS `position: fixed` lock. The lock still
  sets only `overflow`, as it does today.
- A non-modal Drawer, a Pane, a Popover and a DetailPanel still take no lock.
- No app workaround in social-planner. f123 ships once a release has this fix.

## Code review

- greenrack: backend, lang:typescript, react (ui-design left out: nothing visible changes; unix, tui left out: no CLI change)
- decisions: none — markdown only (the ticket Resolution)

## Behaviour

- `packages/ui/src/shared/scrollLock.ts` adds `useBodyScrollLock(active)`.
  It keeps one count for the whole module, as `escapeStack.ts` keeps its
  layer list. The first lock saves `document.body.style.overflow` and sets
  it to `hidden`. Each later lock only adds one to the count. A release
  takes one off the count, and only once per lock: a flag in the release's
  closure makes a second call to the same release do nothing (a guard
  against a double release; StrictMode's lock, release, lock already gets
  a fresh release each time and is correct). The release that brings
  the count to 0 puts back the value saved by the first lock. The order in
  which overlays close no longer matters.
- Dialog.Root locks while `present`, and a modal Drawer.Root locks while
  `present && modal`. Both used the same conditions before: only the
  bookkeeping moves into the shared lock.
- Nothing in the public API changes, and nothing new is exported from the
  package.

## Phases

- [x] Phase 1 — a failing story, then the fix:
      `packages/ui/src/components/Drawer/DrawerDialogScrollLock.stories.tsx`
      (new), with two stories. `DrawerHandsOffToDialog` is the red one: a
      Drawer item closes the Drawer and opens a Dialog in the same click, then
      Escape closes the Dialog. It reads `body` overflow three times: with the
      Drawer open, with the Dialog open after the Drawer has gone, and with both
      gone. It expects `['hidden', 'hidden', '']`. It must fail on the current
      code. It renders inside `<StrictMode>`, so the lock's mount, release,
      mount is exercised. It relies on the Drawer still being present during its
      exit animation, and says so in a comment. `DialogOverOpenDrawer` is a regression guard and passes both before
      and after the fix: a Dialog opens over a Drawer that stays open; after
      Escape the page is still `hidden`, and after a second Escape closes the
      Drawer it is `''`. The story meta resets `document.body.style.overflow = ''` before each story, and each play first checks that `''` start, so one story's leftover `hidden` cannot reach the next. Both stories render a filler block taller than the viewport behind the overlays, so the page can scroll. Then come `packages/ui/src/shared/scrollLock.ts` (new),
      `packages/ui/src/components/Drawer/Drawer.tsx`,
      `packages/ui/src/components/Dialog/Dialog.tsx`, and a patch changeset,
      `.changeset/overlays-share-scroll-lock.md`.
- [ ] Phase 2 — verify, land and release: the new stories plus the existing
      `packages/ui/src/components/Drawer/Drawer.stories.tsx`,
      `packages/ui/src/components/Drawer/DrawerNonModal.stories.tsx` and
      `packages/ui/src/components/Dialog/Dialog.stories.tsx` in Chromium (the
      vitest storybook project, run through `greengate slot run`), plus `tsc`.
      A `browser-check` runs on both new stories in Storybook at 390 px, bound
      to the final tree. Then the PR, merged on green, and a greenrack patch
      release with `tag-release`, as the ticket's answer requires.
- [ ] Phase 3 — close the ticket (decisions):
      `docs/programmes/follow-ups/f151-greenrack-drawer-dialog-scroll-lock.md`
      gets its Resolution and `status = "closed"`, and
      `docs/programmes/follow-ups/map.md` gets its Decisions-so-far line.

## Implementation review

- implementation-review: round 1 approve-with-changes (blocking boolean flag argument, fixed as `BodyScrollLock`; plan record gaps, fixed here); delta approve-with-changes, only the plan record left, done here; third-reading note deliberate.
- backend: round 1 approve-with-changes (low, fixed waits; fixed); delta approve. lang:typescript: approve (2 low, fixed). react: approve.
- Carried: other writers of `body.style.overflow` while a lock is held (none in the repo); two bundled copies of `scrollLock` (none: `escapeStack` has the same shape).

## Preview

evidence: no pixel changes. The fix only changes when `body` gets its
`overflow` back, and the story play tests check that in Chromium.

## Decision log

- 2026-11-28 — a counted module-level lock rather than a stack keyed by
  overlay, because a lock only needs to know whether any overlay still holds
  it. This is the same model as `escapeStack.ts`.
- 2026-11-28 — the lock became a no-argument `BodyScrollLock` component mounted
  as `{present && <BodyScrollLock />}`, because implementation-review ruled a
  boolean hook argument a flag argument (functions.no-flag-arguments).
- 2026-11-28 — the story reads body through `settle()` (100 ms) where a lock
  must still hold, and `waitFor` for the final `''`, because no event marks a
  late restore. The `''` third reading is not vacuous: on the old code the
  `waitFor` times out. `deliberate`.
- 2026-11-28 — the vendored pack was refreshed (greentopo 3.0.0 to 3.0.1, one
  text fix) in `chore(adr): refresh the fleet pack`, as the worktree-task
  start step requires; it is outside the plan's phases.
- 2026-11-28 — `plan-review record` found no ticket-agent transcript (known
  bug f132), so the review findings were applied by hand.

## Verification

Observed on tree `966c166af46a` (after commit `96a6266a`) unless noted. Phases 2 (merge, release) and 3 (ticket) follow the push.

- `DrawerHandsOffToDialog` on the pre-fix code (tree `1dc1f4d281c8` minus the fix). Expected: fails with `['hidden', '', 'hidden']`. Observed: `expected [ 'hidden', '', 'hidden' ] to deeply equal [ 'hidden', 'hidden', '' ]`. The earlier runs without the `settle()` waits read `['hidden', '', '']`: a MutationObserver timeline showed the Dialog restores `hidden` about 160 ms after Escape, just after its popup leaves the DOM (8988 ms `''` when the Drawer finished, 9148 ms `hidden`).
- `DialogOverOpenDrawer` on the pre-fix code, same run, after the red story. Expected: passes. Observed: 1 failed, 1 passed. It is a regression guard (the nested case already closes last in, first out), not a red-to-green check.
- Both new stories after the fix. Expected: pass. Observed: pass (in the 68 of 68 below).
- `browser-check` at 390 px, both stories in Storybook, tree `966c166af46a`. Expected: `body` overflow `hidden` while an overlay is open, `''` after the last closes, no console errors. Observed, story A: `""` at rest; `hidden` with the Menu open; `hidden` with only "New link" open (Menu gone); `""` after Escape. Story B: `""`; `hidden` with Settings and Rename open; `hidden` after the first Escape (Settings only); `""` after the second. Console: none. The planned wheel-scroll check was not measurable: a programmatic `scrollBy` ignores `overflow: hidden` (measured on the earlier tree `1dc1f4d281c8`, where scrollY moved from 0 to 400 under `hidden`), so the readings are the computed overflow of `html` and `body` (both `hidden`-propagated, `visible` after).
- Gate: the Drawer and Dialog story files in Chromium (8 files). Observed: 68 of 68 pass, including `ModalKeepsBackdropAndScrollLock` and `NonModalHasNoModalChrome`.
- Gate: `tsc` on the ui package. Observed: exit 0 (tree `1dc1f4d281c8`); pre-commit typecheck, lint and prettier pass on `96a6266a`.

<!-- panel: repos=greenrack,decisions adds= reviewers=backend,typescript,react,ui-design,tui,unix body-sha=5caffd9e691a -->
