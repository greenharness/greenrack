# Full reviews: A greenrack Tree renders on the server

All seats ran on sonnet-5-5.

## Round 1

- backend — approve-with-changes (19k, 23 s): #1 kb-vision checks beyond /docs (accepted); #2 exact verification (accepted); #3 pending hook check (rejected: clean hydrateRoot covers it); #4 /docs 5xx count (rejected: no metric the person can read; the step names a pass).
- lang:typescript — approve-with-changes (25k, 28 s): #1 windowed path case; #2 red-first run; #3 no-selection case; #4 one getter for both snapshots; #5 next patch tag (all accepted).
- react — approve-with-changes (16k, 22 s): #1 no-selection case; #2 one getter; #3 ArrowDown after hydration; #4 rows by role and name (all accepted).
- ui-design — approve-with-changes (14k, 32 s): #1 no-selection case; #2 windowed case (accepted); #3, #4 notes.
- unix — approve (13k, 17 s): #1 exact curl with failure rule (accepted, shorter).
- tui — approve-with-changes (13k, 20 s): #1 person step pass criterion; #2 exact commands; #3 failure prints joined messages (all accepted).

## Round 2

- backend — approve-with-changes (25k, 12 s): all resolved; new low, carried into implementation: assert exactly one `tabindex="0"` row after hydration in the no-selection case.
- lang:typescript — approve (27k, 6 s): all resolved; low note: wrap windowed row lookups in `waitFor`.
- react — approve (18k, 5 s): all resolved; confirm the layout effect exists (it does, `useTreeKeyboard.ts:73`).
- ui-design — approve (17k, 8 s): all resolved.
- unix — approve (15k, 6 s): resolved; nit `curl -sS`.
- tui — approve (16k, 7 s): resolved; low, carried: the curl line names its URL `http://localhost:<port>/docs/<route>`.

codex: not installed.

## Codex (final)

- codex — approve-with-changes: #1 [high] Phase 2 stopped at the kb-vision merge; kb-vision releases on `v*` tags and deploys by a separate promotion. Accepted: Phase 2 runs through the tag, the Release and Update Helm Chart workflows, the promotion and the running image.

## Delta after Codex

- backend — approve-with-changes (29k, 14 s): resolved. Carried: [medium] a homelab pin would be a third repository: if the chart workflow does not make it, the homelab change gets its own plan/pointer; [low] a Verification row for the running image; [low] kb-vision code-review reason also covers release/deploy.
- lang:typescript — approve-with-changes (29k, 8 s): resolved. Carried: [low] compare deployed image tag/digest to the release tag and name the rollout check.

## Delta after the Picture line

- backend — approve-with-changes: resolved; carried [low] the picture reason could name the release and deploy chain.
- unix — approve: resolved.
- tui — approve-with-changes: carried [medium] name the commands for the Phase 2 checks (`conclusion: success` read explicitly; `kubectl rollout status` and the pod image vs the tag, from the deployment docs).
