---
'@greenharness/greenrack-ui': patch
---

`DetailPanel.Title` and `Drawer.Title` (web) are programmatic focus targets: `tabIndex={-1}` (not in the tab order, no ring) and a `ref` prop, so an app can return focus to the panel heading after a dialog closes.
