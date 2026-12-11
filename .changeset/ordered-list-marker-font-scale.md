---
'@greenharness/greenrack-ui': patch
---

OrderedList (native): the number cell is `sizes.listMarkerW` times the system font scale squared (the text itself scales twice on a device: react-strict-dom resolves `rem` with the font scale and its native Text keeps `allowFontScaling`), so "9." and "10." stay aligned and "10." fits under a larger text size. The web, whose cell is `1.625em`, is unchanged.
