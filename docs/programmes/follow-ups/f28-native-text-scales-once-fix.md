+++
type = "task"
mode = "hitl"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Native text scales once: choose and build the root fix

## Question

f27 found that every native text size in greenrack (the 27 `rem` values in `typography.css.ts`, Badge's `0.625rem`) renders at `fontScale` squared, and that the Textarea `maxRows` cap follows the text. Which of the four options in the f27 Resolution does the person choose: root post-processing that divides the scale out of `fontSize` and `lineHeight` (recommended), native typography tokens in px, `allowFontScaling={false}` at the root (needs an upstream change or a patch), or one fix per component?

## Look at

- The Resolution of f27 (greenrack#281) for the cause and the four options.
- `packages/tokens/src/tokens/typography.css.ts`, `Badge/styles.css.ts`, `Textarea/native.css.ts`, and the OrderedList squared cell with its `holds-until` line (greenrack#278).

## Answer looks like

The person's choice, recorded in the Resolution. Then a greenrack PR that makes native text scale once, drops the OrderedList and Textarea squaring if the option allows it, and keeps a `holds-until` line when it shims react-strict-dom. Before and after screenshots at accessibility-medium and accessibility-extra-large come with it (see f29).

## Resolution
