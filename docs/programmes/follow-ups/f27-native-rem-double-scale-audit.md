+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Native `rem` sizes scale twice: audit greenrack's native layer

## Question

f25 found that react-strict-dom 0.0.55 resolves `rem` as `fontScale * 16 * value`, and its native build never sets `allowFontScaling={false}`, so React Native scales the text a second time. The OrderedList cell is squared to match, which fixes that one cell. At accessibility-extra-large the whole `examples/native` page is unusable, with even the heading breaking mid-word. Which other greenrack native sizes built from `rem` or from text are doubled, and is one fix at the root better than one fix per component?

## Look at

- `examples/native` at accessibility-extra-large on the iOS simulator (the heading breaks mid-word).
- Every native component in greenrack that reads `rem`, `fontScale` or `useFontScale`: search with `git grep -n "fontScale\|useFontScale"` and the `rem` values in the native `css.create` calls.
- The `holds-until` line added by f25 (greenrack#278), which names when the squaring goes away.

## Answer looks like

A list of the native components whose size is doubled, with the screenshot evidence. The Resolution offers 2 to 4 options for the fix (for example `allowFontScaling={false}` at the root, keeping the scale out of `rem`, or one fix per component), with a recommendation first. The choice is the person's.

## Resolution
