---
status: done
plan-id: p-01MA5S6ST43GNYDYEX41VZV0AH
branch: prog/follow-ups/f424-appshell-rail-drawer-exit-complete
ticket: greenrack:follow-ups/f424-appshell-rail-drawer-exit-complete
repos: [greenrack]
adrs: []
---

# AppShell reports the end of its drawer exit

## Review panel

👉 **Decide:** none — approve if releasing the unreleased Tab trap and focus-in fixes together with this small prop is wanted now.
📍 greenrack · 2 phases · 1 release · next: Phase 1, file the ticket and add the prop. Panel: backend, typescript, react, ui-design, tui, unix (all sonnet); codex: not installed.
**Changed by review:** no changeset (this repo has none; PR descriptions are the notes); stories cover scrim, widen and two cycles; release proof reads the publish `conclusion`.
**Verdicts:** round 1: 6 approve-with-changes (tui approve); round 2: 5 approve, backend and typescript approve-with-changes; 7 carried; words 482 → 575 (×1.19).
📄 Full reviews: docs/plans/2026-12-19-appshell-drawer-exit-complete.reviews.md

## Picture

Today the consumer's "+ Add link" cannot tell when the phone drawer is gone. After: it is told.

```
today                          after
Rail item click                Rail item click
  close()                        close()
    -> drawer animates out         -> drawer animates out
  open dialog now? focus fight          |
  or a rAF guess                        v
                                 onDrawerExitComplete()
                                   -> open dialog
```

The left column is today's guess; the right one is the callback this plan adds.

## Goal

social-planner f123 (`docs/plans/2026-12-14-app-shell-collapses-rail-on-phone.md`, in that repo) waits on two Drawer gaps. Checked on greenrack `origin/main`:

- The Tab trap in a modal Drawer is fixed (`6487d50c`, focus-in `dd7ef520`) but sits in no tag; v7.20.0 predates it. It needs a release.
- `Drawer.Root` has `onExitComplete` (v7.13.0) but `AppShell.Rail` builds its Drawer itself and does not pass it on, so a consumer cannot act when the phone drawer has finished closing.

This plan adds that pass-through and releases both.

## Non-goals

- No change to `Drawer` itself, and none to the Tab trap.
- No social-planner change here: bumping greenrack and dropping its rAF fallback is f123's own work once the release is out.
- No new open-state API on `AppShell.Root`.

## Code review

- greenrack: backend, lang:typescript, react, ui-design (unix and tui left out: no CLI change)

## Behaviour

- `AppShell.Rail` takes an optional `onDrawerExitComplete?: () => void`, passed to `<Drawer.Root onExitComplete>`.
- It fires once per drawer open→close cycle, after the exit animation ends, on every way of closing (close button, scrim, Escape, a Rail item calling `close`, widening past the collapse point).
- It never fires when the drawer was not open; at a wide width nothing calls it, and the consumer acts at once.
- Focus is back on the Menu button by the time it fires, unless the app moved it meanwhile (a view it focused keeps it) or the shell widened and Menu is hidden.
- Native: the same prop, same meaning, in `AppShell.native.tsx`.

## Phases

- [x] Phase 1 — add the prop in `packages/ui/src/components/AppShell/AppShell.tsx` and `packages/ui/src/components/AppShell/AppShell.native.tsx`, document it in `packages/ui/src/components/AppShell/AppShell.meta.ts`, add stories in `packages/ui/src/components/AppShell/AppShell.stories.tsx`. No changeset (the repo has none, per its `CLAUDE.md`): the PR description names the new prop and the Tab-trap and focus-in fixes. File follow-ups ticket `docs/programmes/follow-ups/fNNN-appshell-rail-drawer-exit-complete.md` first, NNN the next free number fetched then (f424 was only the number seen when planning).
- [x] Phase 2 — release greenrack with the merged PRs since v7.20.0 (Tab trap, focus-in, this prop) via the `tag-release` skill: the `v*` tag sets every version in `packages/ui/package.json` and the rest, the notes are the PR descriptions, and the version is confirmed before the tag; a failed publish is fixed by the next patch, never by moving the tag.

## Verification

- Stories, each failing on the old code: open then close by the close button fires the callback once, after exit, with focus on Menu; close by Escape, by the scrim, by a Rail item and by widening past the collapse point while open each fire it once; two open/close cycles count 2; focus the app moved during the exit stays (story: a Rail item whose handler focuses `main` leaves it on `main`, and it fails when Menu is focused unconditionally); never opened, never fires (a regression guard, it passes on the old code too). Each story reads `document.activeElement` inside the callback (if Drawer's hand-back wins over Menu, Menu's focus moves into `onExitComplete`), selecting by role and name like `Drawer/DrawerExitComplete.stories.tsx`.
- The repository's loop (test, typecheck, lint) passes.
- Real browser (browser-check, 390 px, Storybook story): open, close, read the callback count and `document.activeElement`.
- After the release: the publish run's `conclusion` is `success`, the tag contains `6487d50c`, and `npm view` shows the confirmed version with `onDrawerExitComplete` in its types.

## Decision log

- 2026-12-19 — Review (Delta): Menu is refocused at exit complete only when focus was lost (on `body` or nothing), so a view the app focused keeps it; the Behaviour bullet and Verification follow.
- 2026-12-19 — The first stories failed: Drawer's own focus hand-back leaves focus on the body when the exit ends, so Menu is not focused by then. As the plan allowed, the Menu focus now runs inside the Rail's exit-complete handler, before the consumer's callback (`menuButtonRef` in the AppShell context).
- 2026-12-19 — relais's verification setup fails while the generated `packages/cli/registry.json` is stale, so the registry was regenerated by hand (`pnpm --filter @greenharness/greenrack-cli run registry`) and committed with the change.

## Verification results (Phase 1)

- Stories: `pnpm exec vitest run --project=storybook packages/ui/src/components/AppShell` in headless Chromium at the `phone` width: all AppShell stories pass, including close button, Escape, scrim, Rail item, widen, two cycles, never opened and focus moved. Without the Menu refocus, four of them failed with `document.activeElement` on `body`.
- Loop: `pnpm run typecheck`, `pnpm run lint` and the commit gate pass; `node packages/cli/scripts/build-registry.mjs --check` passes after `registry` was regenerated.
- Browser (browser-check, Playwright Chromium, 390x844, Storybook from this worktree, tree `74339b96b6ba`): all eight exit stories finish with no console error and no failed request. After close, focus is on Menu for the close button, Escape, scrim, Rail item and two cycles; on `main` when the app moved it; on `body` after widening, with no dialog left. On `layout-appshell--phone`, Menu opens "Navigation" and "Close navigation" returns focus to Menu. The first run found the widen story failing at 390 px (the frame was clamped to the viewport, so it never reached the collapse point); the story now lifts the clamp.

## Verification results (Phase 2)

- v7.21.0 (2026-12-19) contains `df6a5c68` (#352) and `6487d50c`; release run 50453089610 `conclusion` success; `npm pack @greenharness/greenrack-ui@7.21.0` holds `onDrawerExitComplete` in `dist/components/AppShell/AppShell.d.ts`.

## Implementation review

- implementation-review (opus): round 1 approve-with-changes (banner comment, vacuous widen assertion, dead story fields); Delta approve-with-changes; confirming Delta approve.
- backend, lang:typescript, react: approve-with-changes in round 1 and the Delta, approve in the confirming Delta; every finding fixed except `exitSpy`'s double cast, `deliberate: optional typing`.
- ui-design (opus): approve-with-changes throughout; code findings fixed; the brief lacked the scope and traits blocks (`deliberate: the change adds no measure, token or string`); keeping `!active.isConnected` is `deliberate: dropped, browsers move activeElement to body when the focused node is removed`.

<!-- panel: repos=greenrack adds= reviewers=backend,lang:typescript,react,ui-design,tui,unix body-sha=7d866562345e -->
