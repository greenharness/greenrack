---
status: active
branch: prog/follow-ups/cuddly-tiger-web-tooltip-can-be-dismissed-with-escape
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/cuddly-tiger-web-tooltip-can-be-dismissed-with-escape
plan-id: p-01MAHFWNBBEKF6TF87HW9Y8WRP
---

# Tooltip dismisses with Escape

## Review panel

👉 **Decide:** none — programme ticket; approve if a tooltip may take one Escape before its layer.
📍 greenrack · 1 phase · next: Phase 1. Panel: backend, lang:typescript, react, ui-design, unix, tui (sonnet), codex.
**Changed by review:** six stories instead of three; registry.json regenerated; web-scoped catalog sentence.
**Verdicts:** round 2: 4 approve, 2 approve-with-changes; codex approve-with-changes; 3 carried; words 344 → 505 (×1.47).
📄 Full reviews: [reviews](2026-12-23-tooltip-escape-dismiss.reviews.md)

## Picture

```
Escape ─▶ document keydown ─▶ newest layer in escapeStack acts
                              [ Dialog, Tooltip(shown) ]
                                        └─ hides, preventDefault
                              Dialog sees it is not innermost: stays
next Escape ─▶ [ Dialog ] ─▶ Dialog closes
```

The shown tooltip is the newest Escape layer, so it closes first and alone.

## Goal

A keyboard user can dismiss an open web `Tooltip` with Escape without moving
focus (WCAG 1.4.13, Dismissable), and that Escape closes nothing else.

## Non-goals

- `Tooltip.native.tsx`: no bubble is drawn there.
- The "Hoverable" part of WCAG 1.4.13 (pointer moving onto the bubble).
- Cancelling a tooltip still waiting on its `delay`: nothing is shown yet.

## Code review

- greenrack: lang:typescript, react (backend left out: no server or data change; unix, tui left out: no command line change; ui-design left out: nothing drawn changes)

## Behaviour

- Escape hides a shown tooltip, opened by focus or by hover; focus does not move.
- The same key press does not close a `Dialog`, `Popover`, `Drawer` or
  `DetailPanel` behind it; the next Escape does.
- A dismissed tooltip opens again on the next focus or pointer enter.
- A tooltip on the control a layer auto-focuses takes the first Escape once
  shown; the next one closes the layer. This is intended.
- A tooltip hidden because its trigger is off screen takes no Escape.
- An Escape an inner control already handled (`defaultPrevented`) leaves the
  tooltip as it is.

## Phases

- [ ] Phase 1: in `packages/ui/src/components/Tooltip/Tooltip.tsx`, `Root`
      joins `useEscapeLayer(open && coords !== null)` and, while shown, listens for
      `keydown` on `document` as `Popover.tsx` does (return unless Escape, not
      `defaultPrevented`, innermost; then `preventDefault()` and `hide()`). Add the
      stories `EscapeDismisses`, `EscapeHovered`, `EscapeInDialog`,
      `EscapeInPopover`, `EscapeOffScreen` and `EscapeAlreadyHandled` in
      `packages/ui/src/components/Tooltip/Tooltip.stories.tsx`, and one sentence in
      `packages/ui/src/components/Tooltip/Tooltip.meta.ts`: "On the web, Escape
      dismisses a shown tooltip without moving focus and closes nothing else." Then
      run `pnpm greenrack:registry` and commit `packages/cli/registry.json`.

## Verification

- Phase 1: story `EscapeDismisses`: Tab to the trigger, tooltip shows, Escape →
  tooltip gone, `document.activeElement` unchanged; blur and focus → shows again.
- Phase 1: story `EscapeInDialog`: focus the trigger in an open `Dialog`,
  Escape → tooltip gone, dialog present; Escape again → dialog closed.
- Phase 1: story `EscapeInPopover`: the same inside a `Popover`.
- Phase 1: the trigger child is a `Button` in the keyboard stories.
- Phase 1: `EscapeInDialog` also asserts, from a `window` listener, that the
  first Escape is `defaultPrevented`, and that the dialog is still open after
  its close animation would have ended.
- Phase 1: story `EscapeHovered`: hover with focus elsewhere in an open
  `Dialog`, Escape → tooltip gone, focus unchanged, dialog present.
- Phase 1: story `EscapeOffScreen`: in an open `Dialog`, move the shown
  tooltip's trigger off screen, one Escape → dialog closed.
- Phase 1: story `EscapeAlreadyHandled`: the trigger's child calls
  `preventDefault()` on Escape → tooltip and dialog both present.
- Phase 1: the dismissal stories fail without the change to `Tooltip.tsx`.
- Phase 1: `node packages/cli/scripts/build-registry.mjs --check --check-docs`
  exits 0.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,tui,ui-design,unix body-sha=d1413d4818b3 -->
