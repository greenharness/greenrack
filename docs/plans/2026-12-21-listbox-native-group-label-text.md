---
status: approved
ticket: greenrack:follow-ups/f467-native-listbox-group-label-accessible-heading
branch: prog/follow-ups/f467-native-listbox-group-label-accessible-heading
repos: greenrack
adrs: none
---

# Render the native Listbox.Group label as a text element

## Goal

The native `Listbox.Group` label reads as `AXHeading` on iOS, not `AXStaticText`.

## Findings

- f456: the label is `html.div role="heading"`, a `View`, which is no accessibility element; real headings are `Text`.
- `html.span` renders a React Native `Text`, which takes the heading role.

## Phases

1. `Group` label becomes `html.span role="heading"`; source test asserts it.
2. Read the iOS simulator tree when the simulator is reachable; record the result in the ticket.

## Verification

`pnpm test:unit --run listbox-native-group-heading`; `pnpm typecheck:native`.
