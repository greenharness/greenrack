+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: all eight expiring waivers removed, none re-dated; newer unwaived advisories still block a `v*` tag.

decided-by: agent (ADR-0080): remove a line whose advisory was withdrawn or no longer matches the lockfile, rather than re-date it.

| Advisory            | Package    | Outcome                                                                      |
| ------------------- | ---------- | ---------------------------------------------------------------------------- |
| GHSA-vfj7-8cjw-p6xm | braces     | removed: withdrawn 2026-10-23                                                |
| GHSA-hp3w-g68c-fv3c | sprintf-js | removed: withdrawn 2026-10-22                                                |
| GHSA-fc5q-39xc-vjpf | picomatch  | removed: withdrawn 2026-11-18                                                |
| GHSA-86w9-cpqp-85rv | node-forge | removed: withdrawn 2026-12-01                                                |
| GHSA-gcqx-w48m-w2h4 | deepmerge  | removed: withdrawn 2026-11-16                                                |
| GHSA-5p2g-fcmc-qvqq | image-size | removed: fixed in 2.0.3; root lockfile has 2.0.4, `examples/native` has none |
| GHSA-w3rx-r6r6-pgpr | image-size | removed: same                                                                |
| GHSA-g3hv-75wg-m249 | minimatch  | removed: affects 7.0.0 to 11.0.0; the lockfiles have 3.1.5 and 11.0.10       |

`amont run audit-js` exits 0. Its summary line:

    ! audit-js: known vulnerabilities in the dependency tree (.: 12 vulnerabilities found (2 low | 4 moderate | 6 high), examples/native: 42 vulnerabilities found (9 low | 13 moderate | 20 high)) — this will BLOCK a v* tag push

A release-mode run (a `v*` ref on the hook's stdin, nothing pushed) exits 1
before and after the removal with the same 39 blocked ids, none of them among
the eight. So a `v*` tag is still refused, on advisories that never had a waiver:
`ws`, `js-yaml`, `glob`, `minimatch` 11 (both lockfiles) and `node-forge` 1.4.4
(`examples/native`).
