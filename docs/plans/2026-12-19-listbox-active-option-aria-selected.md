---
status: approved
ticket: greenrack:follow-ups/f444-listbox-active-option-aria-selected
branch: prog/follow-ups/f444-listbox-active-option-aria-selected
repos: greenrack
adrs: none
---

# The highlighted Listbox option is aria-selected=true

## Goal

The highlighted option of the web `Listbox` carries `aria-selected="true"`
(the active-descendant pattern), the others `false` unless committed
`selected`. A play test asserts it.

## Phases

1. [x] `Listbox.Option` sets `aria-selected={selected || highlighted}`; the
       visual `optionSelected` style stays tied to `selected` only.
2. [x] `EditorTypeahead` play test asserts the highlighted option is
       `aria-selected="true"` and another is `false`.
3. [x] Verify: typecheck, lint, Storybook test for Listbox in Chromium.

Verification: `pnpm vitest --project=storybook --run Listbox` in Chromium: 3 of 3 passed (EditorTypeahead asserts Grace true, Linus false). Typecheck and lint ran in the pre-commit gate: 30 checks passed.
