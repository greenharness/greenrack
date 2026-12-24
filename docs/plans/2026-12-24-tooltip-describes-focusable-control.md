---
status: done
branch: prog/follow-ups/free-briar-tooltip-aria-describedby-sits-on-the-focusable-c
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/free-briar-tooltip-aria-describedby-sits-on-the-focusable-c
plan-id: p-01MAK6MT05DQ32JQEGYV84W4RV
---

# Tooltip describes the focusable control

## Review panel

👉 **Decide:** none — programme ticket; approve if a DOM effect may set the child's attribute.
📍 greenrack · 1 phase · next: Phase 1. Panel: backend, lang:typescript, react, ui-design, tui, unix (sonnet).
**Changed by review:** cleanup on the kept nodes; a story re-renders the Trigger while shown; delay limit stated.
**Verdicts:** 6 approve; 0 carried; words 435 → 564 (×1.30, corrections); ⚠ codex: usage limit, not run.
📄 Full reviews: [reviews](2026-12-24-tooltip-describes-focusable-control.reviews.md)

## Picture

```
before   <div aria-describedby=tip>   <button>Copy</button> </div>
after    <div>   <button aria-describedby="own tip">Copy</button> </div>
                                          └─ tip added while shown,
                                             removed when hidden
```

The control that takes focus carries the tooltip's id, beside any id it already had.

## Goal

A screen reader on a control inside the web `Tooltip.Trigger` finds the shown
tooltip as that control's accessible description. Today the id is on a wrapper
`div` that never takes focus.

## Non-goals

- `Tooltip.native.tsx`: it already passes an accessibility hint to the control.
- The `delay` before a focus-opened tooltip shows. The description arrives with
  it, after focus, so a screen reader may not speak it until the control is read again.
- Making a child that takes no focus (a `Badge`) focusable.
- A control inside the Trigger that rewrites its own `aria-describedby`, or is
  mounted or re-enabled, without the Trigger rendering, while the tooltip is
  shown: it gets the id on the next show.

## Code review

- greenrack: lang:typescript, react (backend left out: no server or data change; unix, tui left out: no command line change; ui-design left out: nothing drawn changes)

## Behaviour

- While the tooltip is open, every control inside the Trigger that matches
  `FOCUSABLE` (not a `div` with `tabindex="-1"`, nor a disabled button) has the
  tooltip's id in `aria-describedby`, after the ids it already had.
- When it closes or unmounts, only that id is removed; an attribute left empty
  is removed.
- The wrapper never carries `aria-describedby`.
- A Trigger with no focusable control gets no description; the tooltip shows as before.

## Phases

- [x] Phase 1: in `packages/ui/src/components/Tooltip/Tooltip.tsx`, `Trigger`
      drops `aria-describedby` from its `html.div`, holds a ref to it, and in a
      `useLayoutEffect` on `[open, tooltipId, children]` adds the id to each
      `FOCUSABLE` match (from `packages/ui/src/shared/focusTrap.ts`) and removes
      it in the cleanup from those same nodes, with no second query: a control
      disabled since no longer matches. A DOM effect, not a prop on the child: the child is any
      node, and the control can be nested in it. In
      `packages/ui/src/components/Tooltip/Tooltip.stories.tsx`, extend
      `EscapeDismisses` with the description assertions, add the story
      `KeepsOwnDescription` (on an `html.button`: `Button` takes no
      `aria-describedby`), and have `Default` and `Placements` find Root's wrapper
      from the `Badge` up, not by the attribute; `Default` still asserts that it
      does not contain the tooltip. Say in
      `packages/ui/src/components/Tooltip/Tooltip.meta.ts` that on the web a shown
      tooltip describes the focusable control inside Trigger, and that a child
      that takes no focus, a disabled button included, gets no description. Then run
      `pnpm greenrack:registry` and commit `packages/cli/registry.json`.

## Verification

- Phase 1: story `EscapeDismisses`: Tab to the `Button` → accessible description
  is "Hinted tooltip", its `aria-describedby` is the tooltip's id, and no
  ancestor has the attribute; Escape → the button has no `aria-describedby`.
- Phase 1: story `KeepsOwnDescription`: a button with its own description → both
  texts while shown; a click changes its own description id (state above the
  Trigger) → the new text and the tooltip's; its own alone after.
- Phase 1: story `Default`: with the `Badge` tooltip shown, no element has an
  `aria-describedby` naming the tooltip.
- Phase 1: all three stories fail without the change to `Tooltip.tsx`.
- Phase 1: `node packages/cli/scripts/build-registry.mjs --check --check-docs` exits 0.
- Phase 1: in a real browser, the accessibility tree of a focused trigger shows
  the tooltip's text as its description.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,tui,ui-design,unix body-sha=a9d21c3fc641 -->

## Verification results

Run on 2026-12-24 with `vitest run --project=storybook --browser.connectTimeout=250000`.

- `EscapeDismisses`, `KeepsOwnDescription`, `Default` → pass; `Tooltip.stories.tsx` and
  `AppShell.stories.tsx` pass, 59 of 59.
- With the old `Tooltip.tsx` → exactly those three stories fail (3 of 14), as expected.
- With only `children` removed from the effect's dependencies → `KeepsOwnDescription` fails.
- `build-registry.mjs --check --check-docs` → exit 0; typecheck and unit tests pass (relais
  run-6635a2481bab3-238c, accepted).
- Real browser, 1280 and 390 px: Tab to "Hinted" → its description in the accessibility tree is
  "Hinted tooltip", its `aria-describedby` equals the tooltip's id, no ancestor has the
  attribute; Escape → tooltip gone, focus kept, attribute gone. No console error.

## Decision log

- 2026-12-24: the vendored decisions pack was behind, so its refresh (`.adr/packs/decisions.pack`,
  `docs/adr/HEADS.md`) rides this branch as its own commit, as the worktree start step asks.
- 2026-12-24: codex, the panel's last reader, did not run: usage limit until 2026-12-26.
- 2026-12-24: an empty `aria-describedby` on the control counts as no id (review finding).

## Implementation review

- implementation-review: approve on Delta (138k, 69 s; 51k, 20 s); plan record, pack note and empty-id fix applied.
- lang:typescript: approve (74k, 32 s); the same empty-id finding, fixed.
- react: approve (82k, 56 s); no finding.

## Interface review

- Advisory (85k, 55 s): catalog sentence widened to every control, and says what to do for a disabled one.
- `WithBadge` puts text on a child that takes no focus: predates this change, left as a follow-up.
