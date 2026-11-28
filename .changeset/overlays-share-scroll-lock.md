---
'@greenharness/greenrack-ui': patch
---

`Dialog` and a modal `Drawer` share one body scroll lock with a count, so the page scrolls again once the last of them has closed, whatever order they close in. Before, each saved and restored `document.body.style.overflow` on its own. A Drawer item that closed the Drawer and opened a Dialog in the same click (a nav drawer's "Add link") let the page scroll behind the open Dialog, and after the Dialog closed it left `body` at `overflow: hidden`, so the page no longer scrolled.
