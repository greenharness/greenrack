+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The `packages/cli` vitest run fails 56 tests in a fresh worktree

## Question

The session that shipped f421 (greenrack#345) ran `vitest` for `packages/cli` in a fresh worktree and got 56 failures, all in tests that run the CLI binary: `cli.test.ts`, `popover.test.ts`, `doctor.test.ts` and `extension.test.ts`. It guessed the cause is missing build output, but did not confirm that and did not run the suite without its change. CI on the PR passed. Do these tests need a build first (and does CI build before it runs them), or do they fail on `origin/main` as well for a reason that is not the build?

## Look at

- `packages/cli/test/cli.test.ts`, `popover.test.ts`, `doctor.test.ts` and `extension.test.ts`: how each one spawns the binary, and which path it expects.
- `packages/cli/package.json` scripts and the CI workflow step that runs the `packages/cli` tests (is there a build step before them?).
- Run the same suite on a fresh worktree from `origin/main`, once without a build and once after `pnpm --filter` build of the package, and record which of the 56 fail in each.

## Answer looks like

A recorded result for both runs: the failing set on `origin/main` with and without the build. If the failures need a build, the test script or its docs say so, or the tests build first. If they fail on `origin/main` for another reason, the cause is filed as its own follow-up.

gist: the CLI tests run the binary and may need build output; not yet confirmed, and not yet shown to fail without the f421 change.

Evidence: the f421 final answer (PR #345) reports the 56 failures and says the build explanation is unconfirmed.

## Resolution

gist: the failures were the missing `dist/`, not the f421 change; the unit project now builds the CLI when `dist/bin.js` is absent.

Measured on a fresh worktree of `origin/main` (6a8f26df), `pnpm test:unit -- --run packages/cli`:

- No build: 57 failed, 1085 passed. Failing files: `cli.test.ts`, `doctor.test.ts`, `extension.test.ts`, `first-touch.test.ts`, `mockup.test.ts` (43), `popover.test.ts`. All exec `packages/cli/dist/bin.js`.
- After `pnpm --filter @greenharness/greenrack-cli run build`: 1 failed. `popover.test.ts` "registry and CLAUDE.md are current" runs `build-registry.mjs --check --check-docs` (about 24 s alone) and timed out at 60 s under load.
- CI builds the CLI before the unit step (`ci.yaml`, "Build CLI"), which is why the PR passed. Running vitest from `packages/cli` picks the storybook project; use the root `test:unit`.

Fix: `packages/cli/test/global-setup.ts` (a `globalSetup` of the unit project) builds when `dist/bin.js` is missing; a stale `dist/` is not rebuilt. The popover test's timeout is 120 s. With `dist/` removed the whole suite passes: 1142 of 1142.
