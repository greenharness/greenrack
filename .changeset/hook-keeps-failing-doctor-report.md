---
'@greenharness/greenrack-cli': patch
---

The generated session hook keeps a failing `doctor --session` report: a non-zero exit with output replaces the cached report and leaves the doctor key behind, so the next session reruns it; a failure with no output keeps the last report and prints one stderr line. Regenerate with `greenrack hook install`.
