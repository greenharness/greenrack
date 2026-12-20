---
status: approved
ticket: greenrack:follow-ups/f454-extension-test-temp-dirs-leak
branch: prog/follow-ups/f454-extension-test-temp-dirs-leak
repos: greenrack
adrs: none
---

# Remove the extension test's temporary directories

## Goal

Each directory `packages/cli/test/extension.test.ts` makes is removed when its test ends; a run leaves no new `greenrack-*` temp directory.

## Findings

- 16 `mkdtempSync(join(tmpdir(), …))` calls (`consumer()`, `bystander()`, `fakeGrh()` and inline ones) and no cleanup hook in the file.

## Phases

- [x] 1. A `tmp(prefix)` helper records each directory; a file-level `afterEach` removes them with `rmSync({recursive, force})`. Every call site uses it.

## Verification

Count `greenrack-*` dirs in the OS temp dir before and after `vitest run --project=unit packages/cli/test/extension.test.ts`: equal, and the 26 tests pass.

Result: `greenrack-*` directories in the OS temp dir were 3074 before and 3074 after; 26 passed (1 file).
