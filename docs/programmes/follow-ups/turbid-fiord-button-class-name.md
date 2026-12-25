+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack", "schema-studio"]
+++

# Button takes no `className`, so a card-row ghost button is a plain `<button>`

## Question

schema-studio's Build mode (t54) puts a ghost row on each table card to add a column. It is a plain `<button>` because greenrack's `Button` takes no `className`. The row uses classes for two things: `nodrag nopan`, which stop the canvas dragging or panning from it, and `ss-ghost-row`, which styles it as a card row.

Check first whether a wrapper element that carries `nodrag nopan` around a `Button` is enough, as `ColumnRow` does in the same file; then only the styling is open. For the styling, should the row use the existing `ghost` variant, should `Button` take a `className` (or a `style` slot), or should greenrack offer a card-row variant? Say which, and why, in the Resolution.

## Look at

- `Button`'s props (`packages/ui/src/components/Button/Button.tsx`): it is styled by `variant`, `size`, `shape` and `fullWidth` only.
- schema-studio `apps/web/app/editor/TableNode.tsx`, the ghost row, and `.ss-ghost-row` in `editor.css` beside it.

## Answer looks like

A recorded decision, with the change if one is made, and the schema-studio ghost row moved onto it or left as is with the reason.

## Resolution
