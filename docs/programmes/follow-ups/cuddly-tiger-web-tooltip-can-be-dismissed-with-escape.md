+++
type = "task"
mode = "afk"
status = "open"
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

## Handoff

2026-12-23: stopped for a Mac restart. Plan: `docs/plans/2026-12-23-tooltip-escape-dismiss.md` (panel done).

- Committed: the plan, then `Tooltip.tsx` (Escape layer), seven `Escape*` stories, the `Tooltip.meta.ts` sentence and `packages/cli/registry.json`.
- Checked: `build-registry.mjs --check --check-docs` exits 0. The stories have **never run**: every attempt failed with "Failed to connect to the browser session" at load average 600-900. Typecheck not run beyond the commit gate.
- Next: `pnpm exec vitest run --project=storybook packages/ui/src/components/Tooltip/Tooltip.stories.tsx`; check that `EscapeDismisses`, `EscapeHovered`, `EscapeInDialog`, `EscapeInPopover` fail without the `Tooltip.tsx` change; then verification record and Resolution, F4b (`lang:typescript`, `react`), push, merge.
