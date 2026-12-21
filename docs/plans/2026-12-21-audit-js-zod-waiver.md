---
status: done
branch: prog/follow-ups/f517-audit-js-zod-advisory-blocks-v-tag
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f517-audit-js-zod-advisory-blocks-v-tag
plan-id: p-01MACQRBRKX40NWP27WMQWAM0P
---

# Waive the zod advisory kept by @expo/cli

## Review panel

none — approve if the one waiver line and its comment match the Goal.
📍 greenrack · 1 phase · 1 PR · next: add the waiver line. Panel: architect, backend, game-ux, po, react, tui, ui-design, unix, ux-research, rust, typescript (all sonnet).
**Changed by review:** the zod scope is shown from the example lockfile; the waiver comment names the exit condition; the other waivers' 2026-12-31 expiry is written into the Goal.
**Verdicts:** 4 approve-with-changes, 7 approve (round 1); backend approve-with-changes once more on the final body (2 medium wording findings carried into implementation). Words 235 → 447 (×1.9), from fixes to unverifiable claims.

📄 Full reviews: docs/plans/2026-12-21-audit-js-zod-waiver.reviews.md

## Goal

A `v*` tag push passes `audit-js` for the zod advisory (a tag pushed after 2026-12-30 still fails on the other waivers, which expire 2026-12-31; see Phases). The one high `zod` advisory GHSA-mrhx-c7xc-m3w5
is in `examples/native` through `@expo/cli` 55.0.37, which requires `zod` `^3.25.76`,
so no `overrides` entry can move it. One reviewed waiver line, dated 2027-03-20 (89 days out,
inside the file's 90-day limit), lets the tag ship and forces a revisit when an Expo SDK
accepts zod 4.

## Non-goals

- Moving `examples/native` to another SDK. That is a larger change than the release it unblocks.
- Changing any dependency range or override.
- Waiving any other advisory.

## Code review

- greenrack: none — a one-line waiver in a rule file, no code path changes

## Behaviour

`audit-js` on the tree reports GHSA-mrhx-c7xc-m3w5 as covered by a reviewed waiver
until 2027-03-20, and the `v*` tag push passes while the waiver holds.

## Phases

- [x] Phase 1 — waiver line and its comment: `.amont-audit-waivers`. The comment follows the node-forge entry's shape: `examples/native` is private and never published; `@expo/cli` is the only zod 3 path (its lockfile entry pins `zod@3.25.76`); inside `@expo/cli` zod validates only DevTools plugin manifests in its dev server (`build/src/start/server/DevToolsPlugin.js`), which runs on a developer's machine; the exit condition is "an Expo SDK's `@expo/cli` accepts zod 4, or `examples/native` moves to such an SDK". The diff is exactly one waiver line plus its comment.

## Decision log

- 2026-12-21 — waiver rather than an SDK move, because the waiver's expiry forces the revisit and the SDK move is larger than the release. Recorded by programme decision (ADR-0080, ticket f517). At expiry the choice is to re-date the waiver or move `examples/native` to an SDK whose `@expo/cli` accepts zod 4; the waiver is not permanent. The revisit is filed as an afk ticket, due before 2027-03-20, by the ticket's fold; its id is recorded in Outcome.

## Verification

- Scope: `examples/native/pnpm-lock.yaml` pins `zod@3.25.76` only under `@expo/cli` 55.0.37; the root lockfile has zod 4.6.7 alone, so no published package reaches zod 3.
- Phase 1: `amont run audit-js` → the zod advisory reads as covered by a reviewed waiver until 2027-03-20 → observed: exit 0, the zod advisory reported as covered by a reviewed waiver until 2027-03-20 (before the waiver: 1 high, blocking a `v*` tag). The verbatim line is in the ticket's Resolution.
- Phase 1, the other waivers in the file: read from `.amont-audit-waivers` → all expire 2026-12-31 → a tag shipped after that date fails on them, not on zod. Their re-dating is a separate ticket (see Outcome).

## Implementation review

- opus implementation-review, round 1 on tree 2cd8d91e: approve-with-changes (one medium: the comment's reach was unchecked); fixed in e26a1dbbe after checking the published @expo/cli 55.0.37 tarball.
- Delta on the same tree: approve; backend re-bind on the final body: approve.

## Outcome

Shipped: one waiver line and its comment in `.amont-audit-waivers` (first commit af3843fb4; the comment's reach fixed in e26a1dbbe, the reviewed head), the plan commit a4df1f4e1, and the ticket's Resolution.

Not observable before a tag is pushed, so carried as leftovers, not as results: the next `v*` tag's `audit-js` CI run, and the revisit ticket for GHSA-mrhx-c7xc-m3w5 (due before 2027-03-20). The other waivers' re-dating (expire 2026-12-31) is also a leftover.

<!-- panel: repos=greenrack adds= reviewers=architect,backend,game-ux,po,react,tui,ui-design,unix,ux-research,lang:rust,lang:typescript body-sha=8abdad76ee36 -->
