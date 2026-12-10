---
canonical: decisions:docs/plans/2026-12-10-impeccable-wording.md
phases: [2]
ticket: greenrack:follow-ups/f19-no-nested-card-rule
canonical-plan-id: p-01M9GTWSPTQZXNJ7K6E77XHS04
status: active
---

Part of [Take impeccable's composition wording into our design canon](../../../decisions/docs/plans/2026-12-10-impeccable-wording.md).

## Code review

- greenrack: backend, lang:typescript, unix, tui (architect left out: no new module)

## Verification record (Phase 2)

- `pnpm run typecheck` → exit 0.
- `vitest run --project=unit` on eslint-plugin, eslint-config and cli → exit 0 (rule: direct, wrapped, aliased, `.map`, other-package `Card`, clean; guide lookup resolves).
- `build-registry.mjs --check` → exit 0; `prettier --check` on changed files → exit 0.
- Pre-commit gate: 29 checks passed.
- `composition.md`: no line over 80 columns; no line contradicts `ui.design-system` or `ui.measures` (tokens named only as replacements).
- `registry.ts` change (outside the first scope): `.md` suffix optional in `guide:<skill>/<file>`, needed for the rule's message to resolve.
- After review round 1: 641 unit tests in 29 files pass (rule now covers a namespace import, a type import, a sibling Card after a nest, and a portal part).
- `greenrack guide:ui/composition` (built CLI) prints the file; `greenrack skill install` in a fresh git directory places `.claude/skills/ui/composition.md`.
- Lint of a nested-Card file with the built plugin at `warn`: exit 0 with one warning; under `--max-warnings 0` exit 1. The README says so.
- The pointer to `composition.md` is the last section of `SKILL.md`, not under "Before you finish", a table of detection rows that a prose pointer does not fit.
- Review findings: unix approve; typescript, tui, backend and implementation-review approve-with-changes, all accepted (namespace and type imports, portal reset, sibling test, message and rule names, README note, missing checks). Carried: none.
- Consumers: 15 repositories under `~/Developer/Perso` depend on the greenrack eslint config or plugin (kb-vision, ticket-vision, social-planner, duro-app, website-builder, application-landscape and others). `--max-warnings` appears in none of their `package.json` files, so the warning fails none of their lint scripts there; a CI workflow that passes the flag is not checked and the 14-day measure covers it.
- Round 2 (delta): backend and typescript approve; implementation-review's remaining points are the consumer check above (recorded) and the portal reset covering every part of a portal component by local name, accepted: it can only miss a warning, never add one.
- Round 3 (final tree): the portal reset is narrowed to `Dialog.Portal`, `Drawer.Portal` and the `Popup` of `Popover`, `Menu`, `Select` and `Combobox`; a Card in a `Popover.Trigger` still reports. `vitest run --project=unit` on eslint-plugin, eslint-config and cli: 645 tests pass; the commit gate typecheck passes. Consumer CI and hook configs (11 repositories) carry no `--max-warnings`.
