---
'@greenharness/greenrack-ui': minor
---

`useFieldControl()` gives a control the kit does not ship (a rich-text editor, a contenteditable) its Field's wiring: spread its result on the control for `id`, `aria-labelledby` (once the label has text), `aria-describedby` (the description and error ids while mounted), and `aria-invalid`, `aria-required`, `aria-disabled` when they hold. Outside a Field it returns `{}`. `FieldControlProps` is exported with it.
