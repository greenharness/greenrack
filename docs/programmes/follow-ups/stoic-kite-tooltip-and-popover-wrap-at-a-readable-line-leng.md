+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Tooltip and Popover wrap at a readable line length

## Question

`Tooltip` (and `Popover`) cap their width at the viewport only, so a long tooltip stays on one line up to about 1400px on desktop. A sizes token for a readable tooltip line length is missing. Found in the f164 interface review (inbox line of 2026-12-13).

## Look at

- `packages/ui/src/components/Tooltip/styles.css.ts`: `width: 'max-content'` with `maxWidth: calc(100vw - 2 * spacing.xs)`.
- `packages/ui/src/components/Popover/styles.css.ts`: the viewport cap on a set width (`popupWidthFits`) and the optional `popupMaxWidth`.
- `packages/tokens/src/tokens/sizes.css.ts`: `popupMaxW` (280px) exists; decide whether it is this measure or a new token is needed.

## Answer looks like

A token-based readable maximum width that still yields to the viewport on a narrow screen, or a recorded reason why one of the two components needs none.

## Done when

A long tooltip on a 1440px viewport wraps at that width, a narrow viewport still keeps it inside the edges, and the same is checked for `Popover`, each in a browser.

## Resolution

gist: Tooltip wraps at popupMaxW (280px) and an unsized Popover at popoverW (320px); both yield to a narrow screen.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/stoic-kite-tooltip-and-popover-wrap-at-a-readable-line-leng.md

- No new token: `popupMaxW` for the tooltip, `popoverW` for the popover.
- `Popover.Popup` takes the default only without `width` and `maxWidth`. Fixed or unwrappable content still grows it.
- Measured in a browser at 1440px: tooltip 845px to 280px, popover 976px to 320px. At 320px both stay inside the screen.
- Plan: `docs/plans/2026-12-23-tooltip-popover-readable-width.md`.
