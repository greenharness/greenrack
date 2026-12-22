+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
due = "2026-12-31"
+++

# Re-date the audit waivers that expire 2026-12-31

## Question

Eight lines in `.amont-audit-waivers` expire on 2026-12-31: GHSA-vfj7-8cjw-p6xm (braces), GHSA-hp3w-g68c-fv3c (sprintf-js), GHSA-fc5q-39xc-vjpf (picomatch), GHSA-86w9-cpqp-85rv (node-forge), GHSA-5p2g-fcmc-qvqq and GHSA-w3rx-r6r6-pgpr (image-size), GHSA-gcqx-w48m-w2h4 (deepmerge) and GHSA-g3hv-75wg-m249 (minimatch). A waiver is void once expired, so a `v*` tag pushed after 2026-12-31 fails `audit-js` on them. Is each advisory still unfixed upstream, and if so, is its waiver re-dated before the expiry?

## Look at

- `.amont-audit-waivers`: the file's header says a waiver is void once expired or when dated more than 90 days ahead, so a new date may be at most 90 days after the day it is written.
- `amont run audit-js` on the new head, and `npm view <package> versions` for each advisory's package, to see which now has a patched version.

## Answer looks like

Each of the eight lines is either re-dated to a day no more than 90 days ahead, with its comment still true, or removed because its package has a patched version and the lockfile carries it. `amont run audit-js` exits 0 on the result. The Resolution lists each advisory with its outcome and the audit summary line.
