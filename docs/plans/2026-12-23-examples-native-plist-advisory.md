---
status: done
branch: prog/follow-ups/f528-examples-native-plist-advisory
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f528-examples-native-plist-advisory
plan-id: p-01MAG9Y9M2V5NE8TJ5PH28YE7Q
---

# Examples native plist advisory

## Review panel

👉 **Decide:** none — approve if a pinned `plist` 5 loads cleanly through `require`.
📍 greenrack · 2 phases · next: Phase 1. Panel: backend, lang:typescript, unix, tui (sonnet), codex.
**Changed by review:** typed round trip is the proof; audits use `--ignore-workspace`; waiver only on a `plist` 5 failure.
**Verdicts:** round 1: 3 approve-with-changes, 1 approve; carried 7; words 293 → 472 (×1.61, blocking fixes).

## Picture

```
expo > @expo/config-plugins > xcode > simple-plist --require--> plist
                                                        before: 3.1.1 (CJS)
                                                        after:  5.x   (ESM)
```

The one path to `plist`, and the version the override moves it to.

## Goal

`audit-js` stops reporting GHSA-rwwr-mcmf-whxp (high, `plist` < 5.0.1) on
`examples/native`, so it no longer blocks the next `v*` tag.

## Non-goals

No change to a published package, no Expo SDK bump, no other advisory.

## Code review

- greenrack: backend (lang:typescript, unix, tui left out: a lockfile pin, no source or output change)

## Behaviour

`examples/native` resolves `plist` 5.x where it resolved 3.1.1. The only path
is `expo` > `@expo/config-plugins` > `xcode` 4.0.0 > `simple-plist` 1.3.1,
which declares `plist ^3.0.5`; no `simple-plist` release accepts 5.
`plist` 5 is ESM only: `simple-plist` loads it with `require`, which Node
(CI and local: 24) supports, and calls `parse` and `build`, which 5 keeps as
named exports. If a check fails, establish whether the same failure occurs
with the 3.1.1 baseline. Only a failure attributable to plist 5 incompatibility
justifies a waiver; unrelated or inconclusive failures leave verification
incomplete. For that fallback, restore both the manifest and lockfile to their
pre-override contents, reinstall frozen with `--ignore-workspace`, and add
`GHSA-rwwr-mcmf-whxp <expiry> <reason>` to `.amont-audit-waivers`, with an expiry
no more than 90 days ahead. Record the failing operation, evidence of
incompatibility, and a condition for removing the waiver.

## Phases

- [x] Phase 1 — override `plist@<5.0.1` to `^5.0.1` and refresh the lockfile
      (`pnpm install --lockfile-only --ignore-workspace` in `examples/native`):
      `examples/native/package.json`, `examples/native/pnpm-lock.yaml`
- [x] Phase 2 — record the Resolution:
      `docs/programmes/follow-ups/f528-examples-native-plist-advisory.md`

## Decision log

- 2026-12-23 — override over waiver, as the ticket orders, because a patched
  version exists. Done by hand, not through relais: a one-line change.

## Verification

- For the override path, `pnpm --ignore-workspace audit --json` in
  `examples/native`, and `audit-js`, list GHSA-rwwr-mcmf-whxp before, not after.
  For the waiver path, the raw audit still reports it; verify that `audit-js`
  recognizes the valid waiver and no longer treats this advisory as a release
  blocker. Judge by the parsed report, not the exit status (other, waived
  advisories keep it non-zero). Record which outcome was achieved.
- The lockfile diff changes only the override, `plist` and its own
  dependencies.
- The proof that `plist` 5 works (CI never runs it, and prebuild does not call
  `parse` or `build`): through `simple-plist` as `xcode` resolves it, which
  loads `plist` 5.x, `stringify` then `parse` returns a nested dict, an array,
  booleans, an integer, a real, a date, binary data and a string with `&<>`;
  the XML equals the 3.1.1 output; `readFileSync` reads an XML and a binary
  plist.
- `expo prebuild --platform ios --no-install` in `examples/native` exits 0;
  then delete the gitignored `ios/`; `git status` shows only the plan's files.
- Regression only: `tsc` over `examples/native` and `pnpm run export` exit 0.

## Verification results

| Check                                       | Expected                    | Observed                                             |
| ------------------------------------------- | --------------------------- | ---------------------------------------------------- |
| `pnpm audit` on `examples/native`           | GHSA before, not after      | 8 ids with it, then 7 without                        |
| `amont run audit-js`                        | one high fewer              | 8 (4 high) to 7 (3 high); BLOCK stays for `domutils` |
| Lockfile diff                               | override, `plist`, its deps | so; `base64-js` leaves `plist`'s deps                |
| `plist` from `simple-plist`                 | 5.x                         | 5.2.2                                                |
| Typed round trip, XML and binary            | pass, XML equals 3.1.1      | pass, byte-identical                                 |
| `expo prebuild`, `ios/` absent before       | exit 0, tree clean          | exit 0, `ios/` removed                               |
| `typecheck:native:example`, `native:export` | exit 0                      | exit 0, exit 0                                       |

## Implementation review

- implementation-review (opus): approve, no findings; 107k, 68 s.
- backend (sonnet): approve, no findings; 74k, 50 s.

## Full reviews (reference)

Carried into implementation: capture the 3.1.1 XML and audit baseline, then
`--lockfile-only`, then a frozen install before the checks; `audit-js` prints
counts and a BLOCK warning, not unwaived ids; run the root
`typecheck:native:example` and `native:export` scripts; require `ios/` absent
before prebuild and delete only what it created.

- backend (79 s, 53k; then 31 s and 34 s): approve-with-changes each round.
- lang:typescript (69 s, 50k; then 39 s, 11 s): approve-with-changes, then approve.
- unix (31 s, 38k): approve-with-changes. tui (21 s, 33k): approve.
- codex: approve-with-changes; its high finding applied, its medium carried.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,unix,tui,codex body-sha=8e2ef0ce916e -->
