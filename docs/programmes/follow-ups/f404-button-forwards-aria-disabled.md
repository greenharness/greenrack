+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Button does not forward `aria-disabled`

## Question

kb-vision's Today page (triage-inbox t06, kb-vision#96) keeps a panel's Retry button in place while a retry runs, so focus stays on it, and ignores presses; it wanted `aria-disabled="true"` for that state, but `Button` does not forward `aria-disabled`, so assistive technology hears an enabled "Retrying…" button. Should `Button` take `aria-disabled` (focusable, announced as disabled, presses ignored) beside `disabled`?

## Look at

- `Button` in `packages/ui/src/components/Button/` and how it maps `disabled`.
- kb-vision's `docs/plans/2026-12-14-kb-vision-today.md` (Decision log: "the Retrying… button exposes no disabled state") and `app/components/today/Today.tsx`.
- `useFieldControl`, which already emits `aria-disabled` (f63 in decisions' follow-ups map).

## Answer looks like

`Button` forwards `aria-disabled` and ignores presses while it is set, keeping focus, with a play test reading the state from the accessibility tree, released in a changeset. Or a recorded decision that `disabled` is the only supported state, with the reason in Button's usage notes.

## Resolution

gist: `Button` takes `aria-disabled`: it stays focusable, is announced disabled, looks disabled and ignores presses (a submit included); `disabled` is unchanged. Story `AriaDisabled` reads the state. No changeset: this repo releases from the `v*` tag and the PR text.
