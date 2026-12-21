+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Waive the `zod` advisory that `@expo/cli` 55 keeps, so a `v*` tag can ship

## Question

`audit-js` reports a high `zod` advisory, GHSA-mrhx-c7xc-m3w5 (fixed in zod 4.6.6 or later). `@expo/cli` 55.0.37, which `examples/native` now uses after f514 (greenrack#425), requires `zod` `^3.25.76`, so no `overrides` entry can move it. The warning blocks a `v*` tag push. The existing waiver in `.amont-audit-waivers` covers a different advisory, GHSA-86w9-cpqp-85rv.

decided-by: agent (ADR-0080). Recommended option: add an audit waiver now, not move the example to another SDK. Moving SDKs is a larger change than the release it unblocks, and the waiver's expiry forces a revisit. The waiver expires 2027-03-20, inside the 90-day limit the file states.

## Look at

- `.amont-audit-waivers`, for the line format and its header rules.
- `npm view @expo/cli@55.0.37 dependencies.zod` to confirm the range, and the advisory's text.

## Answer looks like

One waiver line, `GHSA-mrhx-c7xc-m3w5 2027-03-20 zod 3 via @expo/cli 55 (examples/native); no override can reach zod 4 while @expo/cli requires ^3.25.76; revisit when an Expo SDK's @expo/cli accepts zod 4`, with a comment above it in the file's style. `audit-js` runs clean locally, and the PR merges on green. The Resolution gives the audit output's summary line.

## Resolution

gist: waiver GHSA-mrhx-c7xc-m3w5 added to `.amont-audit-waivers`, expiry 2027-03-20; `amont run audit-js` now reports the zod advisory as covered by a reviewed waiver.

decided-by: agent (ADR-0080).

Plan: `docs/plans/2026-12-21-audit-js-zod-waiver.md` (plan commit a4df1f4e1; the reviews are in its sidecar). Waiver commit af3843fb4.

Audit output summary line after the waiver (`amont run audit-js`, exit 0):

> audit-js: known vulnerabilities (examples/native: 1 vulnerabilities found (1 high)) — covered by a reviewed waiver (.amont-audit-waivers), so a v\* tag push will pass while it holds, provided the tagged commit contains the waiver file: GHSA-mrhx-c7xc-m3w5 until 2027-03-20

Before the waiver the same check printed `audit-js: known vulnerabilities in the dependency tree (examples/native: 1 vulnerabilities found (1 high)) — this will BLOCK a v* tag push`.

Scope: `examples/native/pnpm-lock.yaml` pins `zod@3.25.76` only under `@expo/cli` 55.0.37; the root lockfile has `zod` 4.6.7 alone.

Leftovers (for the fold to file):

- file: afk ticket to revisit GHSA-mrhx-c7xc-m3w5 before 2027-03-20 (re-date the waiver, or move `examples/native` to an SDK whose `@expo/cli` accepts zod 4).
- file: afk ticket to re-date the other waivers in `.amont-audit-waivers`, which expire 2026-12-31 and make a `v*` tag pushed after that date fail on them, not on zod.
