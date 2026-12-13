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

👉 **Decide:** none — approve if carrying the reviewed branch onto the renamed main is the whole job.
📍 greenrack · 2 phases · 1 release · next: Phase 2 release. Panel: backend, lang:typescript, react, ui-design, tui, unix (sonnet).
**Changed by review:** full file list; `duro` leftovers check; version rule; concrete verification.
**Verdicts:** 5 approve-with-changes, 1 approve; 4 carried; remove 0, merge 0.

## Picture

```
feat/kbd-barchart (9 commits, 2026-10-09, @duro-app/ui)
   │ rename: @duro-app/ui → greenrack-ui, --duro-* → --gr-*
   ▼
origin/main (7.17.0) + Kbd (root) + BarChart (ui/charts)
   │ registry + docs regenerated, tests pass
   ▼
PR merged → tag-release at the next free minor (kb-vision: later)
```

The branch is carried onto the renamed main, then released as a minor.

## Phases

- [ ] Phase 1 — greenrack, carry the branch: replay `feat/kbd-barchart` on `origin/main` with the rename resolved by hand (no merge): `packages/ui/src/components/Kbd/Kbd.tsx`, `packages/ui/src/components/Kbd/Kbd.meta.ts`, `packages/ui/src/components/Kbd/Kbd.stories.tsx`, `packages/ui/src/components/BarChart/BarChart.tsx`, `packages/ui/src/components/BarChart/BarChart.meta.ts`, `packages/ui/src/components/BarChart/BarChart.stories.tsx`, `packages/ui/src/components/BarChart/scale.ts`, `packages/ui/src/components/BarChart/styles.css.ts`, `packages/ui/src/charts.ts`, `packages/ui/src/index.ts`, `packages/ui/test/bar-chart.test.ts`, `packages/tokens/src/tokens/sizes.css.ts`, `packages/ui/package.json`. Kbd on the root; BarChart under the `charts` subpath; tones at 3:1 against `bgCard` computed in the test in every theme; table visually hidden but exposed to assistive tech with an accessible name, found by `getByRole('table', {name})`; a missing day "no report"; last bar named in the legend row. Registry and docs regenerated, `CLAUDE.md` updated; `git grep -i duro` over `packages/ui/src/components/Kbd`, `packages/ui/src/components/BarChart`, `packages/ui/src/charts.ts`, `packages/ui/test/bar-chart.test.ts` and `packages/tokens/src` finds nothing (ADRs, historical plans, the vendored pack and the CLI's legacy-names keep their records); `BarChart/styles.css.ts` uses tokens only; the build emits one `dist/index.css` that carries its styles to consumers.
- [ ] Phase 2 — release (touches `packages/ui/package.json` only through the tag): PR merged on green; the next free minor (above the greater of the latest `v*` tag and `npm view @greenharness/greenrack-ui version`, expected 7.18.0) tagged with `tag-release` after HEAD is seen to advance; the tag, not the committed `package.json` version, sets every package version, tokens included (the `sizes` token addition is additive, so a minor holds); a failed or half-done publish (ui on npm, tokens not, or the reverse) gets the next patch that republishes both, never a re-tag; the ticket's Resolution names the version and a `gist:` line.

## Verification

- `pnpm run typecheck` and `pnpm run lint` exit 0 (lint includes the native-graph check).
- `bar-chart.test.ts` (unit): each tone ≥ 3:1 against `bgCard` in light, dark and high contrast. Empty and all-zero data give no NaN. Result: 0 failed, each case present by name.
- Storybook play tests with axe on the Kbd and BarChart stories: the table found by role `table`, "no report" for a missing day, the last-bar legend, zero axe violations. Result: 0 failed, each named story present.
- `pnpm run greenrack:registry` then `git diff --exit-code`: exits 0.
- `pnpm run build`, then `npm pack --dry-run` lists `dist/charts.js` and `dist/charts.d.ts`, and a scratch project installing the packed tarball imports `Kbd` from the root and `BarChart` from `/charts`.
- After release: the publish run's `conclusion` reads `success`, and `npm view` of `@greenharness/greenrack-ui` and `@greenharness/greenrack-tokens` both read the tag.

Rollback: kb-vision has not moved to the minor yet and pins only after the publish is verified. A published version cannot be unpublished: on a failed publish run, a failed scratch-consumer import or an axe or contrast failure after release, `npm deprecate` it and publish the next patch.

## Non-goals

No new chart types, no behaviour change from the 2026-10-09 design (kb-vision `docs/programmes/triage-inbox/design/design.md`), no kb-vision change.

## Code review

- greenrack: lang:typescript, react, ui-design (backend left out: no server, database or API code; unix, tui left out: no command-line change)

<!-- panel: repos=greenrack adds=contract -->
