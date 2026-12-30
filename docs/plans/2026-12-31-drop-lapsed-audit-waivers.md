---
status: active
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

The newer advisories `audit-js` reports on `ws`, `js-yaml`, `glob`, `minimatch` 11 and `node-forge` 1.4.4 (none was ever waived). Those a release-mode run blocks still refuse the next `v*` tag after this change: the Resolution lists them and the session report hands them to the fold to file. The zod waiver (ticket f523). Any dependency change.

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

## Full reviews (reference)

- backend, round 1: approve-with-changes, 2 findings (release-mode check; name the blocking advisories), both applied; 56k tokens, 66 s.
- backend, round 2: approve, no new finding; 44k tokens, 43 s.
- codex, final: approve-with-changes, 1 medium, carried into implementation: release mode reads the committed waiver file, so run "after" on the commit that removes the lines.

<!-- panel: repos=greenrack adds= reviewers=backend body-sha=8e7ef2216bd1 -->
