---
'@greenharness/greenrack-ui': minor
---

`Drawer.Root` (and `Pane.Root`) take `onExitComplete`, called once per finished exit after focus is back, as `Dialog.Root` does since 7.1.0. For an inside close `onOpenChange(false)` runs first; for a controlled `open` turning false only `onExitComplete` runs; an exit cancelled by a reopen reports nothing. An owner that unmounts at once on `onOpenChange(false)` still loses the focus hand-back, so unmount on `onExitComplete`. Dialog and Drawer, web and native, now share one internal helper for the notice.
