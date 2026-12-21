+++
type = "task"
mode = "afk"
status = "open"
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
