---
status: approved
branch: prog/follow-ups/f33-public-vars-test-reads-built-css
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f33-public-vars-test-reads-built-css
---

# Test the system canvas rule in the built vars.css

## Goal

`public-vars.test.ts` checks the generator source for the f61 system canvas
rule; nothing reads the built `dist/vars.css`. Add a unit test that does.

## Plan

- `packages/ui/test/vars-css-built.test.ts` reads `packages/tokens/dist/vars.css`
  and asserts the `@media (prefers-color-scheme: light)` block holding
  `body:has(:where([data-theme='dark'][data-gr-scheme='system']))` with the
  light `background-color`, `color` and `color-scheme: light`, placed after the
  `body:has([data-theme='light'])` rule.
- The unit job runs without a build, so the test skips when the file is absent,
  unless `REQUIRE_BUILT_VARS=1`, where it fails.
- CI `validate` job: a step after "Build libraries" runs the file with
  `REQUIRE_BUILT_VARS=1`.

## Verification

Build tokens locally, run the test (passes); mutate the selector in a copy of
the generator output and see it fail.
