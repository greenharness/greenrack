---
'@greenharness/greenrack-ui': minor
---

A modal `Drawer` moves focus into its panel on open (the first focusable element, else the panel) and gives it back to the opener on close, as `Dialog` does. Before, only a non-modal drawer did, so a screen-reader user of a modal drawer stayed outside it.
