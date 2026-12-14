+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Text does not take `title` for its truncated text

## Question

kb-vision's Today page (triage-inbox t06, kb-vision#96) clamps each queue title to one line and wanted the full text in a `title` attribute, as its design asks; `Text` does not accept `title`, so the full text is not reachable on hover. Should `Text` forward `title` (at least when it truncates), or is there a greenrack pattern for showing truncated text in full?

## Look at

- `Text` in `packages/ui/src/components/Text/` and its truncation props.
- kb-vision's `docs/plans/2026-12-14-kb-vision-today.md` (Decision log: "no `title` on truncated text").
- `greenrack Tooltip`: whether it is the intended answer instead.

## Answer looks like

`Text` forwards `title` on the web, with a test that the rendered element carries it, released in a changeset. Or a recorded decision naming the component that shows truncated text in full, written into `Text`'s usage notes.
