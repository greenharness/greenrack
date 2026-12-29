# Reviews: delete the returned changeset dir and guard it

- **backend, round 1** (approve-with-changes, 34k, 54 s): [high] a red sibling job does not stop an rnd merge; [medium] it is missing from main-tests; [medium] `[ -z "$(git ls-files)" ]` passes when git fails.
- **platform, round 1** (approve-with-changes, 33k, 43 s): [high] put the check in `mode` before the push-gate post; [medium] run the main-side check in `lint`.
- **backend, round 2** (approve-with-changes, 31k, 41 s): all resolved. Carried into implementation: print the files and the advice; a post-merge row for the lint step; a throwaway-PR row that expects no push-gate status.
- **platform, round 2** (approve, 21k, 27 s): resolved.
- **codex, final** (approve-with-changes): [high] fetch the event's merge commit, not the movable merge ref (applied). [high] post pending, then failure, so an earlier success on the same head is superseded (rejected: no open PR adds a `.changeset/` file, so no head holds a success it should lose).
- **backend, after the Codex edit** (approve, 18k, 16 s): no new finding.
