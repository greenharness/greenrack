---
'@greenharness/greenrack-ui': patch
---

`DetailPanel.Title` and `Drawer.Title` are programmatic focus targets: `tabIndex={-1}` (not in the tab order, no ring) and a `ref` prop (on native the Drawer title shares the part and takes the same props), so an app can return focus to the panel heading after a dialog closes.
