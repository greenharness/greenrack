+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Check the next `v*` tag's `audit-js` CI run passes with the zod waiver

## Question

f517 (greenrack#428) can only be confirmed by a tag: the waiver `GHSA-mrhx-c7xc-m3w5` lets a `v*` tag push past `audit-js`, but the tagged CI run is the first real check of that. Does the next `v*` tag's `audit-js` run pass, and does it report the advisory as covered by a reviewed waiver?

## Look at

- The CI run for the next `v*` tag (`gh run list` on the tag's ref, then the `audit-js` job's log).
- `.amont-audit-waivers`, to confirm the tagged commit carries the zod waiver line.

## Answer looks like

The tagged run's `audit-js` job exits 0 and its summary names `GHSA-mrhx-c7xc-m3w5` as covered until 2027-03-20. The Resolution gives the tag and the run's conclusion read explicitly. If the job fails, file the failure as a new `afk` ticket and keep this one open.
