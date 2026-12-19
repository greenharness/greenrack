+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Input passes combobox ARIA through

## Question

Can `Input` take the combobox props that `Listbox.getAnchorProps()` returns
(`role`, `aria-expanded`, `aria-controls`, `aria-activedescendant`,
`aria-autocomplete`)? `Input` forwards none of them, so the `command-palette`
recipe (greenrack#360, v7.22.0, from kb-vision's triage-inbox t11) sets them on
the element in an effect.

## Look at

- `packages/ui/src/components/Input/`.
- `Listbox.getAnchorProps()`, and the effect in the `command-palette` recipe
  (`greenrack command-palette --source-only`).

## Answer looks like

`Input` forwards those props to its input element, a test checks they land,
and the recipe drops its effect for plain props with its play test still green.

## Resolution

gist: `Input` forwards the `Listbox.getAnchorProps()` props (`role`, `aria-controls`, `aria-expanded`, `aria-activedescendant`, `aria-autocomplete`, `aria-haspopup`) to its input element, as `Textarea` does; the `command-palette` recipe spreads them and drops its effect.

Story `ComboboxAnchor` checks they land; the Input and recipe stories pass.
