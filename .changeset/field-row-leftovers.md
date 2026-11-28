---
'@greenharness/greenrack-ui': patch
---

`Field.Row`: a message that is a component (not a plain string) gets one full stop, read from what it renders: none doubled after its own, one added when it has none, so two messages still read as two sentences. A Field in a row that nothing names (no label text, `errorLabel` or control `aria-label`) warns once in development, naming the fixes. Comments for `FieldRowTypes` and `Form`'s server-error focus say what they guard.
