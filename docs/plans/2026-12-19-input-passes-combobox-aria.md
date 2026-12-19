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

## Results

- `tsc` (web and native) on `packages/ui`: exit 0. eslint on Input and the
  recipe: exit 0.
- Storybook project on `Input` and `docs/ai/recipes`: 3 files, 27 tests
  passed. `ComboboxAnchor` finds the five attributes with the values given;
  the recipe story still finds them on the real input with the effect gone.
- `greenrack:registry` regenerated `registry.json`. `packages/cli` unit
  tests: 450 passed, 1 timed out at 5 s (`extension.test.ts`, the grh
  pointer test: an install spawn, not touched by this change).

## Browser check

none: attribute forwarding with no visual change; the Storybook play tests run in Chromium and assert the attributes on the rendered input.
