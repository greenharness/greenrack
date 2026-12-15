---
status: active
branch: prog/follow-ups/f246-greenrack-modal-drawer-focus-trap
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/f246-greenrack-modal-drawer-focus-trap
plan-id: p-01M9WNB4CNEPJAYJHY4JMC5AD1
---

# A modal Drawer keeps Tab inside it

## Review panel

none — approve if a document-level Tab trap on the modal panel is the right contract and `inert` can follow.
📍 greenrack · 1 phase · 1 PR · next: Phase 1. Panel: backend, lang:typescript, react, ui-design, tui, unix (sonnet).
**Changed by review:** grabber joins the Tab cycle; FOCUSABLE shared; ignore focus outside the panel, visibility filter, panel fallback.
**Verdicts:** round 2 approve-with-changes (1 approve); 9 medium/low carried (nested-modal marker, body/hidden/unmount stories, hand-run failing check); words 231 → 431.

## Picture

```
Tab on last control --> [trap] --> first control   (modal Drawer panel)
Shift+Tab on first --> [trap] --> last control
Focus on panel or body --> [trap] --> first (Shift+Tab: last) control
Focus outside the panel --> [trap] ignores
```

Tab and Shift+Tab wrap inside the open modal panel instead of leaving it.

## Goal

Tab and Shift+Tab in an open modal web Drawer cycle through the panel's controls and never reach the page behind it, so `aria-modal` is true of keyboard focus. Non-modal drawers (Pane) are untouched.

Finding: Dialog does not trap either (focus in, focus back, no Tab handling), so there is no Dialog mechanism to copy.

## Phases

- Phase 1, trap Tab in a modal Drawer: in `packages/ui/src/shared/focusTrap.ts` a `useFocusTrap(panel, active)` hook, registered only while active and removed on cleanup, adds a document `keydown` listener for a plain Tab (ignored when `defaultPrevented` or with ctrl/alt/meta; `preventDefault` only when it moves focus). It acts only when focus is inside the panel, on the panel, or on `body`; focus anywhere else (a Select or Menu popup, a Dialog opened from the drawer) is left alone, which also lets stacked modals work, since only the one holding focus acts. The tabbable list is the exported `FOCUSABLE` selector filtered for visibility and `input[type=hidden]`; the snap grabber is part of the cycle (only the open focus skips it), so Shift+Tab from the grabber or the first control wraps to the last. On the last control (Shift+Tab: first) it moves focus to the other end; on the panel, Tab goes to the first control and Shift+Tab to the last; with no tabbable control focus stays on the panel; if a move does not land inside the panel, the panel takes focus. Limit: this traps keyboard focus; screen-reader browse mode can still reach the page behind until `inert` lands (a follow-up). `packages/ui/src/components/Drawer/Drawer.tsx` calls it with `open && modal`, takes `FOCUSABLE` from `focusTrap.ts` in place of its own copy, and drops the stale "Not trapped" comment. `packages/ui/src/components/Drawer/DrawerFocus.stories.tsx` gains stories, selected by role and name: Tab past the last control wraps to the first and Shift+Tab back (shown failing with the `useFocusTrap` call removed), a snap drawer's Shift+Tab from the grabber stays inside, an empty panel keeps focus, a non-modal drawer lets Tab leave, and focus outside the panel is not hijacked. A patch changeset in `.changeset/`. Verify: tsc clean; `vitest --project=storybook --run Drawer` green.

## Code review

greenrack: none: UI-only keyboard behaviour in one hook, covered by browser stories; no data, API or security path touched.

## Browser check

none: the stories run in a real browser.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,tui,ui-design,unix body-sha=5de7755dc992 -->
