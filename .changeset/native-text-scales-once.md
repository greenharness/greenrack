---
'@greenharness/greenrack-tokens': minor
'@greenharness/greenrack-ui': patch
---

Native text scales once with the system text size. react-strict-dom resolves `rem` as `fontScale * 16 * value` and React Native's `Text` scales the size again, so every native size was `fontScale` squared. The `react-native` export of `@greenharness/greenrack-tokens/tokens/typography.css` is now `typography.native.css.ts`, which holds the same keys in px (the web file keeps `rem`). Metro must honour package `exports` (`unstable_enablePackageExports`, on by default from Metro 0.82, React Native 0.79). Badge's small size reads `sizes.glyphXs` on native. The OrderedList number cell is `listMarkerW` times `fontScale` (it was squared) and the Textarea `maxRows` cap follows the text size. Migration: remove any workaround that squared or divided the font scale for greenrack text. A web build that scans `tokens/src` also emits that file's px variables; nothing reads them.
