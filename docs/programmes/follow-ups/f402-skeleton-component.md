+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# greenrack has no skeleton for loading rows

## Question

kb-vision's Today page (triage-inbox t06, kb-vision#96) wanted skeleton rows while each panel loads, as its artboard draws them, and greenrack has no skeleton component or recipe. It shows a `Spinner` after about 300 ms and a `LiveRegion` instead. Should greenrack ship a skeleton (rows or blocks drawn from tokens, decorative to assistive technology, with reduced motion respected), and what does it look like?

## Look at

- kb-vision's `docs/plans/2026-12-14-kb-vision-today.md` (Decision log: "no skeleton rows") and `app/components/today/Today.tsx`.
- `greenrack Spinner` and `greenrack "loading"`: what covers a loading state today.
- kb-vision's `docs/programmes/triage-inbox/design/design.md`, the Today loading state.

## Answer looks like

A `Skeleton` component (or a recipe) in `@greenharness/greenrack-ui` with its meta, story and a test that it is hidden from the accessibility tree, released in a changeset. Or a recorded decision that greenrack keeps `Spinner` as the one loading indicator, with the reason in the Spinner's usage notes.
