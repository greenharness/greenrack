---
'@greenharness/greenrack-ui': patch
---

A modal `Drawer` keeps Tab and Shift+Tab inside its panel: past the last control focus wraps to the first, so `aria-modal` holds for keyboard focus (screen-reader browse mode is not contained). A non-modal drawer is unchanged.
