---
ticket: greenrack:follow-ups/f409-rail-drawer-title-whitespace-falls-back
status: active
branch: prog/follow-ups/f409-rail-drawer-title-whitespace-falls-back
repos: [greenrack]
adrs: []
plan-id: p-01M9ZNT3M09N5BN6ET5QAEC9EJ
---

# `AppShell.Rail`: a blank `drawerTitle` falls back to `aria-label`

## Review panel

none — approve if a blank `drawerTitle` should fall back to `aria-label` on both platforms, as the ticket asks.
📍 greenrack · 2 phases · 1 PR · next: Phase 1. Panel: backend, language (typescript), react, tui, ui-design, unix (all sonnet).
**Changed by review:** blank is tested on the trimmed value and the original title renders; the `aria-label` comment is updated; the native half is stated as typecheck and review only.
**Verdicts:** round 1: 3 approve-with-changes (backend, language, ui-design), 3 approve; round 2: 6 approve. Carried into implementation: picture label wording, exact heading match in the story. Words 343 → 458 (×1.33): the growth is corrections of wrong or untested statements, which the rule exempts.
📄 Full reviews: `docs/plans/2026-12-16-drawer-title-blank-fallback.reviews.md`

## Picture

```
Rail drawerTitle="   " (blank)
  └─ Drawer.Title   before: "   " (blank)   after: aria-label "Main"
     (web and native alike)
```

A blank `drawerTitle` now reaches the drawer's title as the rail's `aria-label`, so the dialog is never unnamed.

## Goal

A `drawerTitle` that is blank (empty, or only whitespace) falls back to the rail's `aria-label` on web and native, so the phone drawer's visible title and its dialog name are never blank. Today `drawerTitle || ariaLabel` falls back for `""` only: `"   "` leaves the drawer titled with spaces.

## Phases

### Phase 1: blank counts as unset

- `packages/ui/src/components/AppShell/AppShell.tsx` and `packages/ui/src/components/AppShell/AppShell.native.tsx`: `Rail` renders `drawerTitle?.trim() ? drawerTitle : ariaLabel`, so blankness is tested on the trimmed value and a non-blank title renders as given. Update the `drawerTitle` doc comment and the `aria-label` comment (`unless drawerTitle is set` becomes `unless a non-blank drawerTitle is set`) in both. The prop stays `string`.
- `packages/ui/src/components/AppShell/AppShell.meta.ts`: no new claim; the existing description already says drawerTitle sets the title apart.

### Phase 2: story for the whitespace case

- `packages/ui/src/components/AppShell/AppShell.stories.tsx`: add `RailDrawerTitleBlankFallsBack`, the same frame as `RailDrawerTitleEmptyFallsBack` with `drawerTitle="   "`. Its play opens the Menu and asserts the dialog is named `Main` and its heading reads `Main`. Against the old code the dialog heading is blank, so the story fails there. The existing `RailDrawerTitleApart` also asserts its heading reads `Browse` exactly, so a padded title's text is not changed by this phase.

## Verification

- Gate before the fix commit: the new story fails on the old code (dialog heading blank for `"   "`). Record the failing output; if it passes there, the story is wrong and is tightened first.
- Native (`AppShell.native.tsx`): this repository has no native test runner covering `Rail`; the native half is checked by typecheck and the panel's review only, and this plan does not claim more.
- New code: the new story and `RailDrawerTitleEmptyFallsBack` and `RailDrawerTitleApart` pass under the repository's storybook test run.
- `pnpm run typecheck` and the repository's lint pass.
- Real browser, 390 px width, dev server on the `RailDrawerTitleBlankFallsBack` story: open the Menu drawer and record the dialog's accessible name and the `nav` landmark's name, both expected `Main`. Evidence filed under `attestations/<sha>/`.

## Non-goals

- No change to the landmark name: the rail's `nav` keeps `aria-label`.
- No change to how a non-blank title renders (no new trimming of its inner spaces).
- No change to `Drawer` or other components.
- `aria-label` itself is not validated: a blank one is out of scope here.
- `trim()` covers Unicode whitespace such as NBSP, not zero-width characters.

## Code review

- greenrack: react, lang:typescript (unix, tui left out: no command-line output changes)

## Implementation review

_Pending._

<!-- panel: repos=greenrack adds=ui reviewers=backend,language-typescript,react,tui,ui-design,unix body-sha=c6cec68fb584 -->
