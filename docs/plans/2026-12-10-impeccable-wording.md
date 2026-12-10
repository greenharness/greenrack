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
