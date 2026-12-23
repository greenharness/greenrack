# Full reviews (reference)

Round 1 (body 9811b9b7ac93), all approve-with-changes: backend (64k, 122 s),
lang:typescript (55k, 77 s), react (48k, 64 s), ui-design (47k, 49 s),
unix (37k, 24 s), tui (52k, 39 s). Findings, all applied: hover, off-screen and
already-handled Escape untested; no story failed without `preventDefault()`;
keyboard stories need a focusable Button; auto-focused control takes the first
Escape; `registry.json` stale; catalog sentence unwritten.

Round 2 (body d1413d4818b3): backend approve (46k), lang:typescript approve
(49k), ui-design approve (34k), unix approve (36k), tui approve (34k), react
approve-with-changes (42k).

Carried into implementation:

- backend, react (low): `EscapeOffScreen` dispatches `resize` and waits for the
  tooltip to be hidden before pressing Escape.
- codex (medium): a layer opened after a shown tooltip takes Escape first; add
  story `EscapeNewerLayer`.
- codex (medium): run the Tooltip story file explicitly; name which stories fail
  without the change.
