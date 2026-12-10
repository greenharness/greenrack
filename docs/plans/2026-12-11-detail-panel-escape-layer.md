---
status: done
plan-id: p-f21-detail-panel-escape-layer
branch: prog/follow-ups/f21-dialog-escape-closes-detail-panel-behind
repos: [greenrack]
ticket: greenrack:follow-ups/f21-dialog-escape-closes-detail-panel-behind
---

# DetailPanel joins the Escape stack

Escape in a Dialog opened from a DetailPanel closed the panel and the Dialog
with it, not the Dialog alone: `DetailPanel` listened on `document` without the shared
`useEscapeLayer` that `Dialog`, `Drawer` and `Popover` use.

## Phases

- `packages/ui/src/components/DetailPanel/DetailPanel.tsx`: join the stack, act on Escape only when innermost and not `defaultPrevented`.
- `packages/ui/src/components/DetailPanel/DetailPanel.stories.tsx`: story `EscapeClosesDialogBeforePanel` with a play test.
- `.changeset/detail-panel-escape-layer.md`: patch.

## Code review

- greenrack: react

## Verification

- Story fails on origin/main's `DetailPanel.tsx` (panel closed by the first Escape), passes with the fix: first Escape closes the Dialog only, second closes the panel.
- `vitest run --project=storybook` on DetailPanel: 5 pass; `pnpm run typecheck` and eslint on the folder: exit 0.

## Decision log

- No `## Review panel`: a one-hook change on an existing shared mechanism, landed without the panel.

## Implementation review

- implementation-review round 1: approve-with-changes; 2 low findings fixed (changeset wording; story wait now `DURATION_MS.base * 3`). Uncovered by test, noted: a Select or Menu inside a panel that calls `preventDefault` on Escape now leaves the panel open (intended). 85k tokens, 78 s.
- implementation-review delta rounds 2 and 3: approve (both findings resolved; changeset package name fixed).
- code-review-react: approve; two low findings `deliberate:` the wait stays (no detectable end state of the exit), and the button role query already proved the failure on origin/main.

## Browser check

none: the change is Escape-key handling inside a component library; the story play test runs in real Chromium through vitest browser mode (`vitest --project=storybook`), and no app route exists to serve.
