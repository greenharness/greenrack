---
'@greenharness/greenrack-ui': patch
---

OrderedList (native): the number cell is `sizes.listMarkerW` times the system font scale squared. On a device the text scales twice (react-strict-dom resolves `rem` with the font scale and its native Text keeps `allowFontScaling`), so the linear cell let "10." touch its text at accessibility sizes. The web is unchanged.
