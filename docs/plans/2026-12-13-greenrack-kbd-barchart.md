---
status: active
branch: prog/triage-inbox/t01-greenrack-kbd-barchart
repos: [greenrack]
adrs: []
ticket: kb-vision:triage-inbox/t01-greenrack-kbd-barchart
plan-id: p-01M9RR6M6YXZEDX2AS82S42RG0
---

# greenrack ships Kbd and BarChart

## Review panel

pending

## Picture

```
feat/kbd-barchart (9 commits, 2026-10-09, @duro-app/ui)
   │ rename: @duro-app/ui → @greenharness/greenrack-ui, --duro-* → --gr-*
   ▼
origin/main (7.17.0) + Kbd (root) + BarChart (@greenharness/greenrack-ui/charts)
   │ registry + docs regenerated, tests pass
   ▼
PR merged → tag-release at the next free minor → kb-vision moves to it
```

## Phase 1: carry the branch onto main

Replay the six feature commits of `feat/kbd-barchart` after `14c434ad`
(Kbd, BarChart, its fixes, the `charts` subpath, docs) on `origin/main`,
resolving the rename by hand (not a merge). Keep the design's Phase 1:
Kbd on the root; BarChart under the `charts` subpath; solid tone tokens at
≥ 3:1 against `bgCard` computed in the test; a hidden table reachable by role
`table`; a missing day drawn as "no report"; the last bar named in the legend
row. Regenerate registry and docs; update CLAUDE.md's compound table.

Verification: `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, the
storybook play tests with axe, registry/docs freshness checks.

## Phase 2: release

Merge the PR on green, check `npm view @greenharness/greenrack-ui version`,
tag the next free minor with `tag-release`, confirm the version resolves from
npm. The ticket's Resolution names the version and a `gist:` line.

## Non-goals

No new chart types, no behaviour change from the 2026-10-09 design, no kb-vision change.

## Code review

react, lang:typescript

<!-- panel: repos=greenrack -->
