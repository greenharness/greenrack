+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: `Skeleton` ships in `@greenharness/greenrack-ui`: `shape` line, block or circle and `lines` for text rows, drawn from tokens, `aria-hidden`.

The pulse is a CSS animation that the global reduced-motion reset cuts to one 0.01ms iteration, which ends at full opacity; native is still. It is silent to assistive technology, so its meta says to pair it with a `LiveRegion` or `aria-busy`; `Spinner` stays the indicator for a wait with no known shape. The story asserts every placeholder is `aria-hidden` and the page exposes no `status`. No changeset: this repo has none and releases from the `v*` tag (CLAUDE.md).

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f402-skeleton-component.md
