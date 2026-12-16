---
ticket: decisions:follow-ups/f249-greenrack-drawer-title-vs-landmark-label
status: approved
plan-id: p-01M9Z76K1WZK8CAEW2GJRC7ZVA
---

# `AppShell.Rail`: the drawer's title apart from the landmark's name

## Review panel

none — approve if a separate optional `drawerTitle` string, defaulting to `aria-label`, is the wanted split.
📍 greenrack · 1 phase · 1 PR · next: Phase 1. Panel: backend, lang:typescript, react, ui-design, tui, unix (sonnet-5-5).
**Changed by review:** `||` fallback for an empty title; per-platform nav wording; observable Verification.
**Verdicts:** round 2: 4 approve, 2 approve-with-changes; 3 carried into implementation (an empty-string story, the meta sentence that `drawerTitle` never renames landmarks, type `drawerTitle` as `string`); words 168 → 239.

## Picture

```
Rail aria-label="Main" drawerTitle="Browse"
  ├─ nav (rail)    name: Main
  └─ Drawer        title: Browse (default: aria-label)
       └─ nav      name: Main
```

The rail's landmark keeps its name; only the drawer's visible title can differ.

## Goal

`AppShell.Rail`'s `aria-label` is also the phone drawer's visible title, so a
rail named "Main" would title the drawer "Main", and "Navigation" makes screen
readers say "Navigation navigation" (f153's accepted cost). Two values, one
default that keeps today's rendering.

## Phases

### Phase 1: the prop

- `packages/ui/src/components/AppShell/AppShell.tsx` and `AppShell.native.tsx`: `Rail` takes an optional `drawerTitle`. The drawer title shows `drawerTitle || aria-label` (an empty string falls back, so the dialog is never unnamed); every `nav` keeps `aria-label` (web: the rail nav and the drawer nav; native: the drawer nav only).
- `packages/ui/src/components/AppShell/AppShell.meta.ts`: document the prop and its default.
- `packages/ui/src/components/AppShell/AppShell.stories.tsx`: `RailDrawerTitleApart` (rail `aria-label="Main"`, `drawerTitle="Browse"`) asserts `getByRole('dialog', {name: 'Browse'})` and, within it, `getByRole('navigation', {name: 'Main'})`; `PhoneDrawer` keeps asserting the default.

## Verification

- `RailDrawerTitleApart` (aria-label "Main", drawerTitle "Browse"): dialog name "Browse", drawer nav "Main".
- `PhoneDrawer` (no drawerTitle): dialog name equals aria-label, as before.
- Typecheck (web and native: the native line has no runtime test) and lint exit 0. Stories run in Chromium through Vitest.

## Non-goals

No `inert` or focus changes; no rename of `aria-label`.

## Code review

- greenrack: backend, lang:typescript, react, ui-design (unix, tui left out: no CLI output change)

## Full reviews (reference)

Round 1: backend, typescript, react, ui-design approve-with-changes; tui, unix approve. Round 2 as above.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,ui-design,tui,unix body-sha=1bdfedd49ea2 -->
