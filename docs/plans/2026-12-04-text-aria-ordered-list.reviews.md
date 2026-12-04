# Reviews: Text forwards aria props; a new OrderedList

## Full reviews (reference)

Panel on sonnet, round 1 full, round 2 resumed with the diff; Codex (high effort) last; backend re-ran on the final body.

**Carried into implementation** (medium/low after round 2; each is to be done, not optional):

- drop "`tabular-nums` if `Text` can take it": the marker uses proportional digits, and the 9–11 `offsetWidth` story guards alignment (architect, lang, backend, po, react);
- delete the vacuous "10." `scrollWidth <= clientWidth` check, which can never fail on a growing cell; the 9–11 story is the one width check (lang, backend, po);
- Phase 3 `browser-check` runs axe on the certificate page: 0 violations, as before (backend, po, ui-design);
- Verification gains the examples/native simulator mount: markers "1."–"10.", no raw-text error (backend re-run);
- the Text Behaviour claim "silent case is gone" is scoped to web; native RSD still drops `aria-describedby`/`aria-current` (backend re-run);
- the published `npx -y @greenharness/greenrack-cli@7.15.0 OrderedList` exits 0; `COLUMNS=80 NO_COLOR=1` piped output stays within 80 columns with no ANSI; `mockup check` with Root only fails naming `Item` (tui);
- Phase 1 regeneration also re-runs with `git diff --exit-code` clean, and `build-registry.mjs`'s write is checked for temp-file-and-rename (unix, tui);
- an empty Root renders nothing, and the caller owns the empty state; one line in the plan's landed copy records that mockups were skipped because the visual is the existing NumberedSteps (ui-design);
- the meta says lists past 99 items are out of range (lang); play tests use `getAllByRole('listitem')` + `within()`, with the marker reached by container query (react).
- the Done-when line is scoped to web; on native the number is announced, by design (react, formatting delta);
- the simulator mount also checks that `role="list"`/`"listitem"` map on native (react, formatting delta);
- the marker snippet in Behaviour uses a double-backtick span, since its nested backticks end a single one early (ui-design, formatting delta).

**Rejected:** drop the v7.14.0 tag (backend, architect): the person asked for a release per PR. Add cli to the changesets (tui): `release.yaml` publishes every workspace package at each tag. Drop `gap` (po): it is the spacing knob, typed as `SpacingKey`. A story at a 390 px viewport (react): the vitest browser project ignores it, so a fixed wrapper is used.

- **architect** (round 1 45k/26 s, round 2 50k/10 s): approve-with-changes → approve. Index context, SpacingKey, marker width, native split test.
- **backend** (24k/34 s, 30k/17 s, re-run 42k/19 s): approve-with-changes throughout. Native test, picture, axe, the width-check merge, and native scoping after Codex.
- **lang:typescript** (51k/49 s, 56k/11 s): approve-with-changes → approve. Index context, css mocks, fixed wrapper, vacuous check.
- **po** (18k/18 s, 23k/10 s): approve-with-changes throughout. Done-when/rollback, announcement, tabular-nums conditional.
- **react** (48k/46 s, 52k/9 s): approve-with-changes → approve. Marker as div (span ignores text-align), flex: 1.
- **tui** (19k/22 s, 25k/11 s): approve-with-changes throughout. Published-cli and 80-column output checks.
- **ui-design** (44k/34 s, 48k/11 s): approve-with-changes → approve. Width measurement, colour, gap, empty state.
- **unix** (18k/15 s, 23k/8 s): approve-with-changes throughout. Exit/stream assertions, idempotent regeneration, exact version string.
- **codex** (high effort): approve-with-changes, 2 high, both verified in RSD 0.0.55 and applied. The `{n}.` array child crashes native (`index.js:2882` wraps only a single string). `useNativeProps` drops `aria-describedby` and `aria-current` (the `:2418` allowlist only validates).
