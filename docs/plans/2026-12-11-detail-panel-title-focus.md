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

## Behaviour

- `DetailPanel.Title` and `Drawer.Title` take a `ref` and render `tabIndex={-1}`: `focus()` lands on the heading, Tab never stops on it.
- A focused Title shows no outline (`outlineStyle: none`).
- The ticket file is closed with its Resolution on this branch.

## Non-goals

- No change to Dialog's focus return: the consumer decides where focus goes.

## Code review

- greenrack: none — two props on existing parts, covered by implementation-review.

## Verification

- DetailPanel story `TitleTakesFocus`, in Chromium (vitest browser mode): input, click "Focus title", which calls `focus()` through the Title's ref; expected, the heading has `tabindex="-1"`, holds focus and its computed `outlineStyle` is `none`; actual, all three hold (2026-12-11, rebased tree). Without `tabIndex`, `focus()` on an `h2` is a no-op and `toHaveFocus` fails.
- Drawer (non-modal) story `TitleTakesFocus`: input, `title.focus()`; expected, `tabindex="-1"` and focus on the heading; actual, both hold.
- `vitest run --project=storybook` on `DetailPanel.stories.tsx` and `DrawerNonModal.stories.tsx`: 14 of 14 pass; `pnpm run typecheck`: exit 0 (ticket session).

## Decision log

- No `## Review panel`: two attributes on existing parts, landed without the panel.
- The ticket session (c19eefae) skipped this plan, so the push guard did not see the branch as a programme ticket and the session held on a preview approval. The plan was added after the fact by the driver session; the code is unchanged from the reviewed tree.

## Implementation review

- implementation-review round 1: approve-with-changes; 3 low findings, 2 fixed (changeset names the native Drawer; ref path tested), 1 deliberate: no painted-ring browser check, the story asserts the computed outline style.
- implementation-review delta: approve (both on the pre-rebase tree, in the ticket session).
- implementation-review round 1 on the rebased tree c82a1c0a: approve-with-changes; 3 plan-only findings fixed (Verification as input/expected/actual, Behaviour and Non-goals added, ticket closure named). deliberate: no native device check of `tabIndex` through `html.h2`. 80k tokens, 40 s.
- implementation-review delta on ef01d4db: approve; the pre-push snapshot found `packages/cli/registry.json` stale (Title `ref`), regenerated with `pnpm greenrack:registry`. 40k tokens, 19 s.

## Browser check

none: two attributes on library parts; the story play tests run in real Chromium through vitest browser mode (`vitest --project=storybook`), and no app route exists to serve.
