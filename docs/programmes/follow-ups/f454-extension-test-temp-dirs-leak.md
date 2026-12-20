+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The extension test leaves its temporary directories behind

## Question

`consumer()` and `fakeGrh()` in `packages/cli/test/extension.test.ts` create temporary directories and never delete them, so each run leaves more of them in the OS temp directory. The typescript plan reviewer found this while f449 (greenrack#387) was in review; it was already there before that change. Found in f449.

## Look at

- `packages/cli/test/extension.test.ts`: `consumer()` and `fakeGrh()`, and the `mkdtemp` (or equivalent) calls they make.
- Whether the file's `afterAll` or `afterEach` hooks already clean up any other directory it makes, to follow the same pattern.

## Answer looks like

Each directory the test makes is removed when its test ends, and a run of `pnpm test:unit` leaves no new `greenrack` or `grh` temp directories behind. The test still passes.

## Resolution

gist: `extension.test.ts` makes its temp directories through a `tmp(prefix)` helper and a file-level `afterEach` removes them, so a run leaves none behind.

All 16 `mkdtempSync` calls (`consumer()`, `bystander()`, `fakeGrh()` and the inline ones) now use the helper. The count of `greenrack-*` directories in the OS temp dir was 3074 before and 3074 after a run of the file; the 26 tests pass. Plan: `docs/plans/2026-12-20-extension-test-temp-dirs.md`.
