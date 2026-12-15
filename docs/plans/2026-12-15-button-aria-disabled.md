---
status: approved
branch: prog/follow-ups/f404-button-forwards-aria-disabled
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f404-button-forwards-aria-disabled
---

# Button forwards `aria-disabled`

## Goal

A Button that stays focusable while busy (kb-vision's Retrying… button) must be announced as disabled. Decision: `Button` takes `aria-disabled`; while it is set the button keeps focus, is announced disabled, looks disabled, and ignores presses (a form submit included). `disabled` is unchanged.

## Phase 1

- `Button.tsx`: prop `aria-disabled`; forwarded to the host; `onClick` is dropped (and a submit is not triggered) while set; the disabled style applies. The native Tooltip Pressable path ignores presses and reports it in `accessibilityState`.
- Story `AriaDisabled`: reads `aria-disabled="true"`, stays focusable, `onClick` not called by click or Enter.
- Button usage note in `Button.meta.ts`; no changeset (releases come from the `v*` tag and the PR text).

## Verification

- `pnpm run typecheck` and `pnpm run lint`: both pass.
- `pnpm exec vitest run --project=storybook Form Button`: `AriaDisabled` (attribute `aria-disabled="true"`, focus kept, click and Enter call nothing) and `aria-disabled submit does not submit` (click and Enter on the focused button leave the Form's `onSubmit` uncalled) pass.
- Not covered: Enter inside a form's only text field submits it by browser implicit submission, whatever the button; that is not Button's.
