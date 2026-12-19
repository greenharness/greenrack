+++
type = "task"
mode = "hitl"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# A VoiceOver pass on two Listbox.Group headings on the native example

## Question

f441 gave the native `Listbox.Group` heading its own style and checked it on the iOS simulator by sight. No screen reader ran: this host has none an agent can drive. The group has an `aria-label` and a visible label child, so VoiceOver may announce each heading twice. The plan and the review panel's react reviewer both flagged it. Needs a person with VoiceOver.

## Look at

- `examples/native`, run with `cd examples/native && pnpm install && pnpm ios` (the `expo run:ios` script), on the two-group fixture that f441 used (headings "Fruit" and "Vegetables").
- `packages/ui/src/components/Listbox/Listbox.native.tsx`, the `Group` heading and its `aria-label`.

## Answer looks like

A short transcript of what VoiceOver says on each heading, once or twice. If it announces a heading twice, the fix goes in as an `afk` ticket: `aria-hidden` on the label view, or `aria-labelledby` as on the web.
