---
status: done
plan-id: p-f22-detail-panel-title-focus
branch: prog/follow-ups/f22-detail-panel-title-takes-focus
repos: [greenrack]
ticket: greenrack:follow-ups/f22-detail-panel-title-takes-focus
---

# DetailPanel and Drawer titles take focus

A consumer could not return focus to a `DetailPanel` or `Drawer` heading after
a Dialog opened from the panel closed (duro-app t43): the Title rendered no
focus target.

## Phases

- `packages/ui/src/components/DetailPanel/DetailPanel.tsx` and `styles.css.ts`: Title takes `tabIndex={-1}`, a `ref`, and no outline on programmatic focus.
- `packages/ui/src/components/Drawer/parts.tsx` and `parts.css.ts`: the same for `Drawer.Title` (shared by the native Drawer).
- Stories `TitleTakesFocus` on DetailPanel (focus through the ref, outline style) and DrawerNonModal (`tabindex`, `focus()`).
- `.changeset/title-takes-focus.md`: patch.

## Code review

- greenrack: none — two props on existing parts, covered by implementation-review.

## Verification

- `pnpm run typecheck`: exit 0.
- `vitest run --project=storybook` on DetailPanel and Drawer: 57 pass; the DetailPanel run after the ref story: 6 pass.
- Pre-commit gates: 29 pass.

## Decision log

- No `## Review panel`: two attributes on existing parts, landed without the panel.
- The ticket session (c19eefae) skipped this plan, so the push guard did not see the branch as a programme ticket and the session held on a preview approval. The plan was added after the fact by the driver session; the code is unchanged from the reviewed tree.

## Implementation review

- implementation-review round 1: approve-with-changes; 3 low findings, 2 fixed (changeset names the native Drawer; ref path tested), 1 deliberate: no painted-ring browser check, the story asserts the computed outline style.
- implementation-review delta: approve.

## Browser check

none: two attributes on library parts; the story play tests run in real Chromium through vitest browser mode (`vitest --project=storybook`), and no app route exists to serve.
