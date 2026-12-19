---
status: active
plan-id: p-01MA5T423CLIVITESTFRESHWT0
branch: prog/follow-ups/f423-cli-vitest-fails-on-fresh-worktree
ticket: greenrack:follow-ups/f423-cli-vitest-fails-on-fresh-worktree
repos: [greenrack]
adrs: []
---

# The CLI unit tests build dist/ when it is missing

## Goal

`pnpm test:unit` passes in a fresh worktree. On origin/main without a build, 57
tests in cli, doctor, extension, first-touch, mockup and popover tests fail
because they exec `packages/cli/dist/bin.js`; CI builds first. After a build one
test still fails: popover's registry check takes ~24 s alone and times out at 60 s under load.

## Steps

1. A vitest `globalSetup` for the unit project builds the CLI when `dist/bin.js` is absent.
2. Raise that popover test's timeout to 120 s.
3. Close the ticket with both measured runs.

## Verification

`rm -rf packages/cli/dist && pnpm test:unit -- --run packages/cli` passes all 1142.

## Code review

none
