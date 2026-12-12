+++
type = "task"
mode = "hitl"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Native text scales once on a device after f28: prove it with the screenshots and the unit check

## Question

f28 (greenrack#287) made native text scale once: the native typography tokens are px, OrderedList's cell and Textarea's cap follow `fontScale` linearly. Its Resolution left two checks open: the before and after screenshots at accessibility-medium and accessibility-extra-large, and a react-strict-dom `resolveStyle` unit check at a mocked scale. Does the merged fix give the line boxes and text widths f29 expected on the device (rows C, D and F of its table, read once per scale), and does a mocked scale reproduce them without a device?

## Look at

- The Resolution of f28 (greenrack#287) and its "Not captured" line.
- The "What f28 must do" section and the probe table of f29 (greenrack#284): after the fix, rows C, D and F should read 20, 32 and 44 points per line times the scale once (35.7, 57.2 and 78.6 at 1.786).
- `packages/tokens/src/tokens/typography.native.css.ts` and the `react-native` export condition, `packages/ui/src/hooks/useFontScale.native.ts` (and its web sibling `useFontScale.ts`), and the probe in `docs/programmes/follow-ups/assets/` that f29 used.

## Answer looks like

Before and after screenshots at accessibility-medium and accessibility-extra-large on the same device, with the line-box heights read for rows C, D and F. Then a `resolveStyle` check at a mocked scale that reproduces the device numbers, or a note that it does not. A device capture needs the person to run it, so this is HITL. Any step that fails is recorded with its numbers.

## Resolution

Not yet resolved.
