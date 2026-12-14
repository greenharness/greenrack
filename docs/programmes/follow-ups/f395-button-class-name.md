+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Button takes no `className`, so a card-row ghost button is a plain `<button>`

## Question

schema-studio's Build mode (t54) puts a ghost row on each table card to add a column. It is a plain `<button>` because greenrack's `Button` takes no `className`, so the row cannot be styled as a card row. Should `Button` take a `className` (or a `style` slot), or should greenrack offer a card-row variant? Say which, and why, in the Resolution.

## Look at

- `Button`'s props and how its other styling hooks (`styles`, variants) work.
- schema-studio `apps/web/app/editor/TableNode.tsx`, the ghost row.

## Answer looks like

A recorded decision, with the change if one is made, and the schema-studio ghost row moved onto it or left as is with the reason.

## Resolution
