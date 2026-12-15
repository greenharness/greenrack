---
status: approved
branch: prog/follow-ups/f402-skeleton-component
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f402-skeleton-component
---

# A Skeleton component for loading rows

## Goal

kb-vision's Today page wants skeleton rows while a panel loads; greenrack has only `Spinner`. Decision: ship `Skeleton` in `@greenharness/greenrack-ui`, drawn from tokens (`bgInset`, `sizes.glyphMd`/`thumbSm`, `radii`, `spacing`), `aria-hidden`, pulsing on the web with the global reduced-motion reset stopping it, still on native.

## Phase 1

- `Skeleton/` (component, styles, meta, stories): `shape` line | block | circle, `lines` for text rows with a shorter last row.
- Export from `index.ts` and `index.native.ts`; regenerate `packages/cli/registry.json`.
- Story asserts the placeholders are `aria-hidden` and expose no role.
- Add `duration.pulse` (1500ms) to the tokens (`motion.css.ts`, `keys.ts`, the eslint token map) so the pulse is not a raw duration.
- Render `Skeleton` in `examples/native/src/AllExports.tsx` (a unit test requires every native export there).
- No changeset: this repo releases from the `v*` tag and its PR text.

## Verification

- `tsc --noEmit` in packages/ui: clean.
- `vitest --project=storybook --run Skeleton`: 2 passed (Default, Lines).
- `build-registry.mjs --write-docs` then `--check --check-docs`: current.
- pre-commit gates (prettier, typecheck, lint, lint-js): passed.

## Browser check

none: stories run in a real browser in the vitest storybook project.
