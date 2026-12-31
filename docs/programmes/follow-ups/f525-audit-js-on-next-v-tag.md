+++
type = "task"
mode = "afk"
status = "open"
blocked_by = ["f528-examples-native-plist-advisory", "long-wigwam-clear-the-audit-advisories-that-block-a-v-tag"]
repos = ["greenrack"]
+++

# Check the next `v*` tag's `audit-js` gate passes with the zod waiver

## Question

f517 (greenrack#428) can only be confirmed by a tag: the waiver `GHSA-mrhx-c7xc-m3w5` lets a `v*` tag push past `audit-js`, but the tag's own push is the first real check of that. Does the `audit-js` gate pass on the next `v*` tag, and does it report the advisory as covered by a reviewed waiver?

## Look at

- The output of `greengate land --tag <tag>` for the next `v*` tag. `audit-js` is a greengate pre-push gate on the machine that pushes the tag; no workflow in `.github/workflows` runs it, so the tag's CI run has no such job.
- `.amont-audit-waivers`, to confirm the tagged commit carries the zod waiver line.

## Answer looks like

The tag's `audit-js` gate exits 0 and its summary names `GHSA-mrhx-c7xc-m3w5` as covered until 2027-03-20. The Resolution gives the tag, that summary line, and the conclusion of the tag's `Release` run read explicitly. If the gate fails, file the failure as a new `afk` ticket and keep this one open.

## Handoff

2026-12-22, held: no `v*` tag contains the waiver, and the gate would refuse one cut from `main` today.

- The latest tag is v7.22.0 (2026-12-19). The waiver commit 271be3be3 is from 2026-12-21, and `git tag --contains 271be3be3` prints nothing.
- On `origin/main` at dcc05215c, `greengate run audit-js` exits 0 (it only warns off a tag) and prints: `audit-js: known vulnerabilities in the dependency tree (examples/native: 2 vulnerabilities found (2 high)) — this will BLOCK a v* tag push`.
- `pnpm audit --ignore-workspace --json` in `examples/native` names the two. One is the waived zod advisory. The other has no waiver: `GHSA-rwwr-mcmf-whxp`, `plist` below 5.0.1 (3.1.1 installed), uncontrolled recursion in its binary property-list parser, through `expo > @expo/config-plugins > xcode@4.0.0 > simple-plist@1.3.1 > plist`. The root workspace audit is clean.
- The latest `simple-plist` (1.3.1) asks for `plist` `^3.0.5`, and the latest `xcode` (4.0.0) asks for `simple-plist` `^1.3.1`, so no upgrade of either reaches 5.0.1. An override to `plist` 5 is untested: that version is ESM only.
- No release was cut for this check: it would publish to npm, and no plan asks for one.

Next: clear the `plist` advisory, then read the gate's output when the next `v*` tag is landed. A tag landed after 2026-12-31 also needs the waivers of f524 re-dated.

2026-12-26, rebased onto origin/main `cf9a914f3`: f528 (the `plist` override, greenrack#441) and f529 (the `domutils` and `hono` advisories) are closed on origin/main. `greengate run audit-js` there now prints: `known vulnerabilities (examples/native: 1 vulnerabilities found (1 high)) — covered by a reviewed waiver (.amont-audit-waivers), so a v* tag push will pass while it holds, provided the tagged commit contains the waiver file`, naming GHSA-mrhx-c7xc-m3w5 until 2027-03-20. The remote has no `v*` tag after v7.22.0, so the ticket stays held until one is landed; its `blocked_by` is satisfied, the tag is what it waits on.

Next: read the gate's output when the next `v*` tag is landed; if that is after 2026-12-31, land f524 (still open) first.
