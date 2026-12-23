+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Dialog, Drawer and DetailPanel stop Escape at the layer behind

## Question

`Dialog`, `Drawer` and `DetailPanel` handle Escape with `stopPropagation()` but
not `preventDefault()`, so a layer behind them may also close on the same key
press. Found while reading the code for the web Tooltip Escape ticket
(cuddly-tiger, greenrack#449); not yet reproduced with real keys.

## Look at

- `packages/ui/src/components/Dialog/Dialog.tsx:113`, `packages/ui/src/components/Drawer/Drawer.tsx:65`, `packages/ui/src/components/DetailPanel/DetailPanel.tsx:117`: the Escape handlers.
- `packages/ui/src/shared/escapeStack.ts` and the Tooltip Escape change (plan `docs/plans/2026-12-23-tooltip-escape-dismiss.md`) that calls `preventDefault()`.
- Reproduce first in a real browser with real key presses: a `Popover` or `Tooltip` open inside a `Dialog`, `Drawer` or `DetailPanel`, and a `Dialog` over a `Popover`. Also check a tooltip inside a `Drawer` or `DetailPanel` at 1280 px and at 390 px, since no story covers it.

## Answer looks like

One Escape closes only the innermost layer: the handlers call `preventDefault()` as well as `stopPropagation()`, and a test shows the layer behind stays open after one Escape. If the reproduction shows no layer behind closing, the ticket closes with that evidence and no change.
