# Full reviews: f151 overlays share a scroll lock

Round 1 (body 7fce1c200948), all opus:

- backend, approve-with-changes (59 s): high, leftover `hidden` from the red story fails the guard story (accepted: meta reset); medium, name the exact red readings (accepted: `['hidden','','hidden']`); low, the release flag protects nothing (rejected: kept as a double-release guard, StrictMode rationale reworded).
- lang:typescript, approve-with-changes (58 s): high, same leak (accepted); medium, flag rationale wrong (accepted, reworded); low, red state depends on the exit animation (accepted: story comment).
- react, approve-with-changes (52 s): high, same leak (accepted); medium, no StrictMode story (accepted: red story renders in `<StrictMode>`).
- ui-design, approve-with-changes (60 s): high, same leak (accepted); medium, the browser-check re-reads the style string (accepted: tall filler, `window.scrollY`).
- tui approve (22 s), unix approve (14 s): no CLI change.

Round 2 (body 5caffd9e691a): backend, typescript, react, ui-design, tui, unix all approve; no new finding.

Ledger note: `greenbelay plan-review record` found no ticket-agent transcript (known bug f132), so the findings were applied by hand.
