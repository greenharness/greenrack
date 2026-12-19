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

1. `Listbox.Option` sets `aria-selected={selected || highlighted}`; the
   visual `optionSelected` style stays tied to `selected` only.
2. `EditorTypeahead` play test asserts the highlighted option is
   `aria-selected="true"` and another is `false`.
3. Verify: typecheck, lint, Storybook test for Listbox in Chromium.
