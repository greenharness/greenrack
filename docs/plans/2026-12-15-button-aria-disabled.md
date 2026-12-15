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

Typecheck, lint, the Button stories under vitest browser.
