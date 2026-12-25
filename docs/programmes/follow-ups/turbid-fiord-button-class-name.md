+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack", "schema-studio"]
+++

# Button takes no `className`, so a card-row ghost button is a plain `<button>`

## Question

schema-studio's Build mode (t54) puts a ghost row on each table card to add a column. It is a plain `<button>` because greenrack's `Button` takes no `className`. The row needs one for two reasons: the canvas library reads the classes `nodrag nopan` on the element, and `ss-ghost-row` styles it as a card row. A style slot alone covers only the second. Should `Button` take a `className` (or a `style` slot), or should greenrack offer a card-row variant? Say which, and why, in the Resolution.

## Look at

- `Button`'s props (`packages/ui/src/components/Button/Button.tsx`): it is styled by `variant`, `size`, `shape` and `fullWidth` only.
- schema-studio `apps/web/app/editor/TableNode.tsx`, the ghost row, and `.ss-ghost-row` in `editor.css` beside it.

## Answer looks like

A recorded decision, with the change if one is made, and the schema-studio ghost row moved onto it or left as is with the reason.

## Resolution
