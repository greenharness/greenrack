---
status: active
branch: prog/follow-ups/f439-input-passes-combobox-aria
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f439-input-passes-combobox-aria
---

# Input passes combobox ARIA through

## Goal

`Input` takes `Partial<ListboxAnchorProps>` (`role`, `aria-controls`,
`aria-expanded`, `aria-activedescendant`, `aria-autocomplete`, `aria-haspopup`)
and forwards them to its input element, as `Textarea` does. The
`command-palette` recipe drops its attribute-setting effect for plain props.

## Steps

1. `Input.tsx`: extend the props, forward through `extraProps`; update meta.
2. Story `ComboboxAnchor` with a play test that the attributes land.
3. Recipe: spread `Listbox.getAnchorProps()` and `role="combobox"` on `Input`;
   delete the effect.

## Verification

Typecheck, lint, Input and `docs/ai/recipes` stories under vitest browser,
registry and cli tests.
