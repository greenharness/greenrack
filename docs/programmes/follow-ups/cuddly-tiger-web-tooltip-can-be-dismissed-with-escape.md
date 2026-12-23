+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Web Tooltip can be dismissed with Escape

## Question

The web `Tooltip` has no Escape dismissal (WCAG 1.4.13, Dismissable): a focus-opened tooltip cannot be dismissed without moving focus. Found in the f164 review (inbox line of 2026-12-13).

## Look at

- `packages/ui/src/components/Tooltip/Tooltip.tsx`: `Trigger` shows and hides on pointer and focus events only; there is no key handler.
- `packages/ui/src/shared/escapeStack.ts` (`useEscapeLayer`), which `Popover.tsx` uses so that Escape closes the innermost layer first.

## Answer looks like

Escape hides an open tooltip while focus stays on the trigger, and does not also close a `Dialog`, `Popover` or other layer behind it.

## Done when

A test opens a tooltip by focus, presses Escape, and finds the tooltip gone with focus unmoved; another does the same inside a `Dialog` and finds the `Dialog` still open.

## Resolution

gist: Escape hides a shown web Tooltip, focus stays on the trigger, and the layer behind stays open.

`Tooltip.Root` joins the shared `escapeStack` while its popup is shown, so it is
the innermost layer: Escape hides it, calls `preventDefault()` and leaves a
`Dialog`, `Popover`, `Drawer` or `DetailPanel` behind it for the next Escape.
Stories `EscapeDismisses` (by focus) and `EscapeInDialog` are the two tests the
ticket asks for; both fail without the change. Plan:
`docs/plans/2026-12-23-tooltip-escape-dismiss.md`.
