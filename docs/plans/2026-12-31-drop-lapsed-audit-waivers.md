---
status: done
branch: prog/follow-ups/f524-re-date-expiring-audit-waivers
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f524-re-date-expiring-audit-waivers
plan-id: p-01MB4N89YGAJNNA0YPRR83H8HH
---

# Drop the lapsed audit waivers

## Review panel

👉 **Decide:** none — approve if a waiver for a withdrawn or fixed advisory should go, not be re-dated.
**Changed by review:** release-mode check before and after; blocking newer advisories named.
📍 greenrack · 1 phase · 421 words · next: Phase 1: remove the eight waivers. Panel: backend (sonnet-5-6).
**Verdicts:** 1 approve; 0 carried; words 334 → 421 (×1.26).
codex: approve-with-changes, 1 carried.

## Picture

```
.amont-audit-waivers: 9 lines ──> 1 line (zod)
  5 withdrawn upstream ─┐
  3 no longer match  ───┴─> removed
```

The file drops the eight lines that expire today and keeps the zod waiver.

## Goal

The eight waivers that expire 2026-12-31 leave `.amont-audit-waivers`, so the file holds only waivers that still match an advisory in the dependency tree.

## Non-goals

The newer advisories `audit-js` reports on `ws`, `js-yaml`, `glob`, `minimatch` 11 and `node-forge` 1.4.4 (none was ever waived). Those a release-mode run blocks still refuse the next `v*` tag after this change: the Resolution names their packages, the Outcome lists the ids, and the session report hands them to the fold to file. The zod waiver (ticket f523). Any dependency change.

## Code review

- greenrack: none — no reviewed file type

## Behaviour

`.amont-audit-waivers` keeps its format header and the zod line. No line is re-dated: none of the eight advisories is reported by `pnpm audit` in either workspace.

| Advisory            | Package    | Why the line goes                                                   |
| ------------------- | ---------- | ------------------------------------------------------------------- |
| GHSA-vfj7-8cjw-p6xm | braces     | withdrawn 2026-10-23                                                |
| GHSA-hp3w-g68c-fv3c | sprintf-js | withdrawn 2026-10-22                                                |
| GHSA-fc5q-39xc-vjpf | picomatch  | withdrawn 2026-11-18                                                |
| GHSA-86w9-cpqp-85rv | node-forge | withdrawn 2026-12-01                                                |
| GHSA-gcqx-w48m-w2h4 | deepmerge  | withdrawn 2026-11-16                                                |
| GHSA-5p2g-fcmc-qvqq | image-size | fixed in 2.0.3; root lockfile has 2.0.4, `examples/native` has none |
| GHSA-w3rx-r6r6-pgpr | image-size | same                                                                |
| GHSA-g3hv-75wg-m249 | minimatch  | affects 7.0.0 to 11.0.0; the lockfiles have 3.1.5 and 11.0.10       |

## Phases

- [x] Phase 1 — remove the eight lines and their comments: `.amont-audit-waivers`; record the ticket's Resolution: `docs/programmes/follow-ups/f524-re-date-expiring-audit-waivers.md`

## Decision log

- 2026-12-31 — remove rather than re-date, because a waiver for a withdrawn or fixed advisory asserts a risk that is not there.
- 2026-12-31 — done by hand, not through relais, because it is one deletion in one file.

## Verification

- `pnpm audit --json` in the root and in `examples/native` (`--ignore-workspace`): none of the eight ids appears.
- Release mode, before and after the removal (both on 2026-12-31, while the eight waivers are still valid): `printf 'refs/tags/v0.0.0 %s refs/tags/v0.0.0 %040d\n' "$(git rev-parse HEAD)" 0 | amont pre-push-audit-js` (nothing is pushed). Expected: the same exit code and the same blocked ids both times, none of the eight among them, and no "NOT checked" or "did NOT run" warning.
- Each `pnpm audit --json` output carries `metadata.vulnerabilities` (the audit answered), so an absent id is not a failed request.

## Outcome

- `pnpm audit --json`, both workspaces: metadata present, none of the eight ids.
- Release mode on `eb58fa624` (nine lines) and `fbdb98e53` (zod line only): exit 1 both times, the same 39 blocked ids, none of the eight, no "NOT checked" warning; lockfiles unchanged between them. The installed hook was run as `greengate --hooks-dir <hooks> pre-push-audit-js`.
- `amont run audit-js`: exit 0.
- The branch also carries the regenerated AGENTS.md block (one line).
- The 39 blocked ids: CVE-2026-144291, GHSA-2c5r-wgj8-9fr5, GHSA-2j99-9xr9-8qvj, GHSA-2mvf-44v5-7m6v, GHSA-2xrw-5p2q-h55j, GHSA-3749-gxg9-4qm7, GHSA-49wm-jrhm-7jr8, GHSA-4f24-j528-49r3, GHSA-4f2g-8g52-xpr2, GHSA-6jp5-wpxx-g65c, GHSA-6pgf-8pq2-6hv6, GHSA-7748-3pxh-4r6r, GHSA-7v6x-962f-pq9p, GHSA-8vcw-c7rf-mfwq, GHSA-9qhm-wq3j-j774, GHSA-c2f4-jhh5-6jxf, GHSA-c2rc-mfgr-7g6v, GHSA-c8g7-6j84-27x3, GHSA-ch2x-r546-f75q, GHSA-cr65-7wx4-q5vw, GHSA-fmgx-xj44-xhxr, GHSA-fx9c-v7fv-x2gr, GHSA-g43v-85q5-vxpx, GHSA-gf9w-p28v-g2cc, GHSA-hp5p-9wvv-f553, GHSA-hvfg-x766-5wj9, GHSA-j9p8-jr9h-jf4f, GHSA-m29p-c7xq-xwj3, GHSA-mvv2-m5qf-cfcc, GHSA-p9q2-3w37-w9wr, GHSA-ph72-6qx5-m2gq, GHSA-q5xr-2c22-5qfr, GHSA-rx28-c24h-x234, GHSA-v27q-xm59-5w47, GHSA-v534-89xw-5wvm, GHSA-w7p6-25gg-jppr, GHSA-w9q8-q27m-pgqx, GHSA-wh4r-fjr5-fj52, GHSA-x728-49rf-gm68.

## Implementation review

- approve (opus, 71k tokens, 36 s); one low: ids missing from the Resolution, deliberate: listed in Outcome above.

## Full reviews (reference)

- backend, round 1: approve-with-changes, 2 findings (release-mode check; name the blocking advisories), both applied; 56k tokens, 66 s.
- backend, round 2: approve, no new finding; 44k tokens, 43 s.
- codex, final: approve-with-changes, 1 medium, carried into implementation: release mode reads the committed waiver file, so run "after" on the commit that removes the lines.

<!-- panel: repos=greenrack adds= reviewers=backend body-sha=8e7ef2216bd1 -->
