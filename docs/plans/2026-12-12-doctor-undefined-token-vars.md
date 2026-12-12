---
status: active
plan-id: p-f83-doctor-undefined-token-vars
branch: prog/follow-ups/f83-greenrack-doctor-undefined-token-vars
repos: [greenrack]
ticket: decisions:follow-ups/f83-greenrack-doctor-undefined-token-vars
---

# doctor reports a hashed token var nothing defines

An app that compiles the tokens from source references StyleX-hashed token vars (`var(--xs-x1ekhnqz)`) that only `greenrack-ui/dist/index.css` defines. If the hashes drift, spacing and fonts fall back silently. Nothing re-checks it.

## Phases

- `packages/cli/src/commands/doctor.ts`: new rule `token-var` (error), run inside the fresh-build scan `media-var` already does. For each fresh built stylesheet it collects every hashed static token var it references (`--<name>-x<hash>`), and reports by name those that no fresh built stylesheet and not the installed `<scope.ui>/dist/index.css` declares. StyleX runtime variables (`--x-width`, the `--x-` prefix) and unhashed variables are ignored. If the ui dist cannot be found, a warning says so, only when something is undefined.
- `packages/cli/test/doctor.test.ts`: fixtures: a renamed token fails; a token defined by the ui dist passes; a runtime variable passes; own-sheet definition passes; no dist gives a warning.
- `packages/cli/README.md`: rule row.

## Non-goals

- No check of source files; no change to freshness rules.

## Code review

- greenrack: none — one check in one file with tests, covered by implementation-review.

## Verification

- `vitest run --project=unit packages/cli/test/doctor.test.ts doctor-scopes.test.ts`: 50 of 51 pass; the one failure (`exits 1 with parseable JSON from the bin`) needs `dist/bin.js`, which is not built in this worktree. The three new `token-var` tests cover a renamed token (fails, by name, exit 1), defined/runtime vars (pass) and a missing ui dist (warn).
- Not run: against activity-vision's real build (no build or install on this machine); the ticket's "activity-vision passes" half is unverified.
