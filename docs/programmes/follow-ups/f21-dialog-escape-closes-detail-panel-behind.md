+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Escape in a Dialog over a DetailPanel closes only the Dialog

## Question

At 1280 px, Escape in a `Dialog` opened from a `DetailPanel` closes the panel behind it and leaves the Dialog open (seen in duro-app t43: revoke dialog over the identities cert panel). Make Escape dismiss the topmost layer only.

## Look at

- `DetailPanel` and `Dialog` Escape handling (dismissable layer or key listeners).
- A story or test that opens a Dialog from inside a DetailPanel.

## Answer looks like

A greenrack PR with a failing-then-passing test: Escape closes the Dialog and leaves the DetailPanel open; a second Escape closes the panel. A patch changeset.

## Resolution

gist: DetailPanel joins the shared Escape stack (`useEscapeLayer`), so Escape in a Dialog opened from a panel closes only the Dialog and the next Escape the panel; story `EscapeClosesDialogBeforePanel` fails before, passes after; patch changeset (greenrack PR).
