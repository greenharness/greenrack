+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The highlighted Listbox option is aria-selected=true

## Question

The highlighted option has `aria-selected="false"`; the listbox pattern marks the active descendant `aria-selected="true"`. Found in f440.

## Look at

- `packages/ui/src/components/Listbox/`, the option's ARIA attributes and `aria-activedescendant`.

## Answer looks like

The highlighted option carries `aria-selected="true"`, the others `false`, and a play test asserts it; the accessibility tree is read in Chromium.

## Resolution

gist: the highlighted `Listbox.Option` is `aria-selected="true"` (`selected || highlighted`); the committed-choice style is unchanged; `EditorTypeahead` asserts it, Storybook Listbox tests pass in Chromium.
