---
status: approved
ticket: greenrack:follow-ups/f457-cli-extension-and-skill-install-tests-flake
---

# packages/cli tests that fail under load

## Goal

Name the packages/cli tests that fail under load and fix the cause in the test, not by raising timeouts.

## Finding

Under 8 and 24 busy loops, `pnpm exec vitest run --project=unit packages/cli/test` passed 451/451 (3 runs, then 1). The slow spots: `skill install > packs skills/...` spawns `npm pack --dry-run` and took 19.6 s (it only passes thanks to its 60 s cap; at default load npm takes seconds and a slow `npm` start is the likely earlier "skill install" failure); the grh pointer test spawns node four times (4.1 s loaded, 5 s default before f449).

## Steps

1. cli.test.ts: replace the npm spawn with a check of package.json `files` and the SKILL.md files (ci.yaml already runs `npm pack --dry-run`).
2. extension.test.ts: split the four-spawn grh pointer test into one test per command (two spawns each).

## Verification

cli.test.ts and extension.test.ts pass under 24 busy loops.

Result: after the change, `vitest run --project=unit packages/cli/test/cli.test.ts packages/cli/test/extension.test.ts` under 24 busy loops: 87/87; the two pointer cases 2.0 s and 1.8 s, the files-list test 1 ms. The extension release-plumbing test now also asserts ci.yaml names the four SKILL.md paths, the guard the removed npm spawn duplicated.
