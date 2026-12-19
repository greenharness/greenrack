+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Nothing fails when `skills/greenrack-mockup/SKILL.md` drifts from `skill-template.ts`

## Question

f422 (greenrack#359) edited the skill text in `packages/cli/src/skill-template.ts` and regenerated `packages/cli/skills/greenrack-mockup/SKILL.md` by hand with `pnpm --filter` `skill:generate`. Its plan said the CLI drift test fails on a template-only edit; the CLI suite passed before and after regenerating, so no test guards that text. Should a test (or a CI step) compare the generated SKILL.md with what the template produces, so a template edit without regeneration fails?

## Look at

- `packages/cli/scripts/generate-mockup-skill.mjs` and the `skill:generate` script in `packages/cli/package.json`.
- `packages/cli/test/cli.test.ts`, `extension.test.ts` and `skill-migrate.test.ts`, which import from `skill-template.ts`: what each one compares.

## Answer looks like

A test or CI step that fails when the template and the committed SKILL.md differ, shown failing on a template-only edit, or a recorded reason that the generated file need not be committed.

gist: the drift test the f422 plan relied on does not cover the template's text; a template-only edit passes the CLI suite.

Evidence: f422's final answer (PR #359).

## Resolution

gist: no new test: `packages/cli/test/extension.test.ts` ("commits skills/greenrack-mockup/SKILL.md as the template renders it", since the Duro v6 extension, 2026-11-08) already compares the committed SKILL.md with `SKILL` byte for byte, so a template-only edit fails the unit suite.

Shown failing: appending ` DRIFT` to the template's `name:` line (template only, SKILL.md untouched) failed exactly that test (`extension.test.ts`, 1 failed, 25 passed); reverted, it passes. f422's premise ("the CLI suite passed before and after regenerating") most likely came from a run that did not include `extension.test.ts` or edited both files together; the cause was not established. Run the unit project (`pnpm test:unit`), not `packages/cli` alone with `-t`, to get the guard.
