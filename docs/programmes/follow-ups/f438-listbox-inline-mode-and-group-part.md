+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Listbox has an inline mode and a group part

## Question

Can `Listbox` render its options inline, in the flow of its parent, and group
them under a labelled heading? The `command-palette` recipe (greenrack#360,
v7.22.0, from kb-vision's triage-inbox t11) could not use it: `Listbox.Root`
is a portalled popover, so inside a `Dialog` it floated over the footer and
sat outside the `aria-modal` dialog. The recipe renders its own inline listbox
from tokens instead (`role` group and option, `aria-activedescendant`).

## Look at

- `packages/ui/src/components/Listbox/`, and how its popover is portalled.
- The `command-palette` recipe (`greenrack command-palette --source-only`),
  whose hand-rolled listbox is what this would replace.

## Answer looks like

`Listbox` takes an inline mode that renders no popover, and a group part with
an accessible name. Stories cover both inside a `Dialog`, with axe clean. The
`command-palette` recipe uses them and keeps its play test green.

## Resolution

gist: `Listbox.Root` takes `inline` (in the parent's flow: no portal, placement or popover layer) and `Listbox.Group` names a `role="group"` by its visible `label`; the `command-palette` recipe uses both and its play test (axe included) passes.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f438-listbox-inline-mode-and-group-part.md
