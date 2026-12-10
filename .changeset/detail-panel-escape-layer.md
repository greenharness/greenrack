---
'@greenharness/greenrack-ui': patch
---

DetailPanel joins the Escape stack: Escape in a Dialog opened from a DetailPanel closes only the Dialog, and the next Escape closes the panel (before, the first Escape closed the panel and the Dialog with it).
