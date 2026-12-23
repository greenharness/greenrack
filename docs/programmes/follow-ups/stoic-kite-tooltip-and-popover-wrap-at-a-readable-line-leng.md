+++
type = "task"
mode = "afk"
status = "open"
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
