---
status: approved
ticket: greenrack:follow-ups/f456-listbox-group-label-header-trait-on-ios
branch: prog/follow-ups/f456-listbox-group-label-header-trait-on-ios
repos: greenrack
adrs: none
---

# Read the native Listbox.Group header trait off the iOS simulator

## Goal

The iOS accessibility tree shows the header trait on a `Listbox.Group` label, or the mismatch is recorded and filed.

## Phases

1. The native example's bare Listbox (`PickerDemo`) wraps its options in a `Listbox.Group`, so the example renders one.
2. Run Metro for the example, open it on the booted iPhone simulator, read the group label's accessibility element (`ui_describe_all`), record it in the ticket Resolution.

## Verification

Simulator accessibility tree of the group label; `pnpm typecheck:native`.

## Browser check

none: the change is a native example and a ticket note; no web surface is touched.
