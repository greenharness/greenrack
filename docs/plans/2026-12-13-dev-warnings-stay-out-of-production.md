---
status: done
branch: prog/follow-ups/f191-greenrack-devwarnonce-warns-in-production
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/f191-greenrack-devwarnonce-warns-in-production
plan-id: p-01M9QD6BZFJ3FD7N3KAP8CY82S
---

# Dev warnings stay out of production

## Review panel

👉 **Decide:** none — approve if one try/catch around a bare `process.env.NODE_ENV` read, shared by the three callers, ends production warnings.
📍 greenrack · 1 phase · next: Phase 1. Panel: backend, lang:typescript, react, tui, ui-design, unix (sonnet), codex.
**Changed by review:** no-define case bypasses esbuild's default define; story play splits dev/prod counts; browser check needs the play, not console silence (Codex).
**Verdicts:** final 2 approve, 4 approve-with-changes; Codex approve-with-changes (1 high applied); 9 carried; words 690 → 940 (×1.36, high findings, agent-decided in a drive); remove 0, merge 0.
📄 Full reviews: [2026-12-13-dev-warnings-stay-out-of-production.reviews.md](2026-12-13-dev-warnings-stay-out-of-production.reviews.md)

## Picture

none: one predicate shared by three modules.

## Goal

greenrack-ui's development-only warnings reach production browser consoles. `packages/ui/src/shared/devWarnOnce.ts` and `packages/ui/src/components/ThemeProvider/warnDropped.ts` decide production with `typeof process !== 'undefined' && process.env?.NODE_ENV === 'production'`. Two faults:

- `process.env?.NODE_ENV` is not the text `process.env.NODE_ENV` that a bundler's define replaces (the f122 browser check saw the `Field.Row` unnamed-field warning in the static, production Storybook).
- `typeof process` is never replaced either. In a browser bundle there is no `process`, so the guard alone makes the check false even once the `?.` is gone.

The library build (`vite build`, lib mode) keeps `process.env…` verbatim in `dist/index.js` (measured: `Fl = typeof process < "u" && process.env?.NODE_ENV === "production"`), so the consumer's bundler is the one that must see the replaceable text.

Answer to the ticket's question: one helper, `packages/ui/src/shared/isProduction.ts`, reads the plain expression with no guard, inside a try/catch:

- Vite (app build), webpack (`optimization.nodeEnv`), esbuild (`define`) and Metro replace the text `process.env.NODE_ENV`, so the read becomes `"production" === 'production'`.
- Node and SSR have a real `process`.
- An unbundled page with no `process` throws a ReferenceError, which is caught and read as development (the warning shows, nothing crashes).

`import.meta.env` is not used in shipped `src`: Vite lib mode would replace it at greenrack's own build and hard-code one mode into `dist` for every consumer, and Metro has no `import.meta`.

## Non-goals

- The stories' own `import.meta.env.PROD` / `VITEST` reads: Storybook code, never shipped.
- Third-party code in `dist` (react-strict-dom's `process.env.NODE_ENV` reads): already the replaceable form.
- A `__DEV__` global or a build-time flag of greenrack's own.

## Stock option

The stock idiom is the one React and most libraries ship: a bare `process.env.NODE_ENV !== 'production'` the consumer's bundler replaces. It is used as is; the try/catch only keeps an unbundled page from crashing where the bare read throws (Grid's read throws there today).

## Code review

- greenrack: lang:typescript, react (backend, unix, tui, ui-design left out: no server, no command-line output and no visible design change; the `.tsx` is one story's play assertion)

## Behaviour

- `devWarnOnce`, `warnDropped` and Grid's invalid-`columns` error read `isProduction()` (a module-level constant where they had one), never `process` directly.
- A browser bundle built with `process.env.NODE_ENV` defined as `"production"` and no `process` global prints no `[greenrack-ui …]` and no `[greenrack] ThemeProvider dropped` warning.
- The same bundle defined as `"development"`, or not defined at all with no `process`, warns once and does not throw.
- The changeset text tells a consumer on an unbundled page to define `process.env.NODE_ENV` as `"production"` to silence the warnings.
- Node with `NODE_ENV=production` stays quiet (the existing `field-row-label.test.ts` case).
- The `RowUnnamedFieldWarns` story's play expects one warning in development and none when `import.meta.env.PROD` (the published Storybook): the `Enter a date.` row-line check runs in every build, `toHaveLength(1)` and the message match run only when `!import.meta.env.PROD`, and a production run asserts `unnamedWarnings()` has length 0 with a message naming the production build, the same `counts` split `RowSiblingRendersOnce` uses (Field.stories.tsx:1176); today its play would fail in the published build once the warning is gone.

## Phases

- [x] Phase 1 — shared predicate and a bundler-shaped test: `packages/ui/src/shared/isProduction.ts`, `packages/ui/src/shared/devWarnOnce.ts`, `packages/ui/src/components/ThemeProvider/warnDropped.ts`, `packages/ui/src/components/Grid/columns.ts`, `packages/ui/test/is-production.test.ts`, `packages/ui/package.json` (esbuild as a devDependency, since it is not declared today), `packages/ui/src/native-guard/globals.d.ts` (comment only), `packages/ui/src/components/Field/Field.stories.tsx`, `.changeset/dev-warnings-stay-out-of-production.md` (patch)

## Decision log

- 2026-12-13 — try/catch around an unguarded read, not a `typeof process` guard, because bundlers replace `process.env.NODE_ENV` but not `typeof process`, so the guard keeps the browser bug.
- 2026-12-13 — Grid's `columns.ts` moves to the helper too, because its unguarded read throws on an unbundled page; one predicate for every dev-only message.
- 2026-12-13 — `ThemeOverrides.stories.tsx` (`WarnsDroppedModeValue`) gets the same production split as `RowUnnamedFieldWarns`, outside the Phase 1 file list, because it ships in the published Storybook (`!dev` only hides it from the sidebar) and its play would fail there once the warning is gone.
- 2026-12-13 — the production branches wait on a signal, not a timer (implementation review): an `EffectsRan` child for ThemeProvider (React flushes a commit's passive effects together, children first) and two animation frames for Field; `act` throws in a production React build, so it is not usable in the published Storybook.
- 2026-12-13 — esbuild is pinned at 0.25.12, the single version the lockfile already resolves through Vite, so the devDependency adds nothing to the tree.

## Verification

- Phase 1, unit: `packages/ui/test/is-production.test.ts` bundles `src/shared/devWarnOnce.ts` with esbuild (`platform: 'browser'`, `define` of `process.env.NODE_ENV`) and runs it in a `node:vm` context with no `process` and a spy console: defined `"production"` → no warning; `"development"` → one warning; no define → one warning, no throw (esbuild's browser platform defines `process.env.NODE_ENV` by default, so this case sets `define: {'process.env.NODE_ENV': 'process.env.NODE_ENV'}` and asserts the bundle text still contains `process.env.NODE_ENV`, so the vm run takes the catch path). A `process` stub with `env.NODE_ENV = "production"` and no define stays quiet (the Node/SSR path). Each case uses a fresh vm context, and the cases also cover `warnDropped.ts` and `columns.ts`. Run against today's `devWarnOnce.ts` first: the production case must fail (red), then pass on the fix. A second case asserts no file under `packages/ui/src` (stories excepted) reads `process.env?.` or guards with `typeof process`, and that the text `process.env.NODE_ENV` occurs only in `shared/isProduction.ts`. → red on the old `devWarnOnce.ts`/`warnDropped.ts`/`columns.ts` (3 of 5 failed: the production bundle printed 2 warnings, the unbundled page threw `ReferenceError: process is not defined` from Grid, the scan found 2 files); green on the fix, 5 of 5, with `field-row-label` and `grid-columns` (16 tests).
- Phase 1, story: the storybook vitest project runs `Field` `RowUnnamedFieldWarns` in dev (expects one warning); the static build's play expectation (none under `import.meta.env.PROD`) is checked in the browser run below. → `vitest --project=storybook` on `Field.stories.tsx` and `ThemeOverrides.stories.tsx`: 44 passed (both warning stories see their warning in development).
- Phase 1, dist: `pnpm --filter @greenharness/greenrack-ui build`, then the helper's read in `packages/ui/dist/index.js` is the literal `process.env.NODE_ENV` with no `?.` and no `typeof process`. → the helper sits in the shared chunk `dist/Table-*.js` as `try { return process.env.NODE_ENV === "production"`; `process.env?.NODE_ENV` 0 and `typeof process` 0 in `dist/index.js`. The static Storybook folds it to `try{return!0}`.
- Phase 1, native: the native-guard typecheck (tsconfig using `native-guard/globals.d.ts`) compiles `isProduction.ts` with 0 errors. → `pnpm run typecheck` (web, then `tsconfig.native.json`) exit 0.
- Phase 1, browser: build the static Storybook from the worktree; the `browser-check` agent opens `Field` `RowUnnamedFieldWarns` in a fresh document and requires successful completion of its production play, including the zero-count assertion on captured warnings. Report that result explicitly: console silence alone is insufficient because `spyOnWarn` suppresses output. Exercise a ThemeProvider with a dropped token in a separate fresh document without that suppressing spy, and report no `[greenrack] ThemeProvider dropped` line. Report no `[greenrack-ui` line as supplementary evidence. The unit test adds a `warnDropped` production case. The dev storybook vitest run must complete its play with one captured unnamed-field warning. → static build at 1280x800, isolated contexts: Interactions panel PASS for `RowUnnamedFieldWarns` (`expect([]…).toHaveLength(0)`) and for `WarnsDroppedModeValue` (`expect([]…).toEqual([])`); console on both iframe pages: 0 `[greenrack-ui`, 0 `[greenrack]` (one favicon 404). Screenshots in `attestations/b67628089a11/`.

## Implementation review

- implementation-review (opus): approve-with-changes, then Delta approve-with-changes; fixed the 100 ms sleep and the `result` name; plan records filled here (56k/72 s, 28k/60 s).
- lang:typescript (sonnet): approve-with-changes, then approve; Probe typed from the modules, scan heuristic documented; esbuild pin deliberate (29k/20 s, 16k/9 s).
- react (sonnet): approve-with-changes, then approve; waits on effects, not a timer (36k/24 s, 15k/11 s).

## Outcome

Shipped: `isProduction()` (a bare `process.env.NODE_ENV` read in a try/catch) behind every development-only message, a bundler-shaped unit test, and production splits in the two warning stories. Surprise: the static Storybook would have failed both warning stories' plays once the fix landed, so the stories had to change with it.

<!-- panel: repos=greenrack adds= reviewers=backend,lang:typescript,react,tui,ui-design,unix,codex body-sha=c3e1450f687d -->
