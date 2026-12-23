---
status: active
branch: prog/follow-ups/brave-cave-greenrack-root-scripts-have-no-tsconfig
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/brave-cave-greenrack-root-scripts-have-no-tsconfig
plan-id: p-01MAH377BBHH70JZ2KYV6Z1M8T
---

# Root scripts typecheck

## Review panel

👉 **Decide:** none — approve if `skipLibCheck: false` over seven files stays clean.
📍 greenrack · next: Phase 1. Panel: backend, lang:typescript, platform, tui, unix (sonnet); codex: usage limit.
**Changed by review:** `skipLibCheck: false`; `*.mts` in the commit gate; lockfile may re-key `@types/node` peers.
**Verdicts:** round 1: 5 approve-with-changes; 2 carried; words 328 → 460 (×1.40, blocking fixes); remove 0, merge 0.

## Picture

```
pnpm typecheck ─┬─> typecheck:scripts ──> tsc over scripts/   (new)
                └─> pnpm -r run typecheck ──> packages/*      (as before)

CI lint job ──────> typecheck:scripts                     (new, every run)
```

The root `scripts/` TypeScript gets a project, a local gate and a CI step.

## Goal

A type error in greenrack's root `scripts/` TypeScript fails `pnpm typecheck`
(the pre-commit gate) and CI. Today no `tsconfig` covers those files.

## Non-goals

No type checking of the `.mjs` or `.sh` scripts (`checkJs` stays off). No
change to a published package, so no changeset.

## Code review

- greenrack: backend, lang:typescript, platform (unix, tui left out: no script or output change)

## Behaviour

`scripts/tsconfig.json` extends `../tsconfig.base.json`, sets `noEmit` and
`types: ["node"]`, and includes `**/*.ts` and `**/*.mts`: today seven files
(two `.d.mts`, four tests, one setup module). It also sets `skipLibCheck:
false`: the base's `true` would skip the two `.d.mts` files.

The pre-commit `typecheck` scope in `greengate.conf` gains `*.mts` (it is
`*.ts,*.tsx`), so a commit touching only a `.d.mts` is gated; run `amont
trust` if amont asks for it again. `pnpm typecheck` runs `typecheck:scripts`
first, then `pnpm -r run typecheck` as before (`-r` skips the workspace root,
so there is no recursion). The CI `lint` job runs `pnpm typecheck:scripts` on
every run: the `validate` job's `pnpm typecheck` is skipped on an attested
head, and this step takes about a second. `@types/node` `^24.0.0`, the range
`packages/cli` declares, becomes a root dev dependency, so the types do not
depend on `shamefully-hoist`.

## Phases

- [ ] Phase 1 — add the project and wire it: `scripts/tsconfig.json`,
      `package.json`, `pnpm-lock.yaml`, `.github/workflows/ci.yaml`,
      `greengate.conf`

## Decision log

- 2026-12-23 — a project under `scripts/` over widening a package's
  `include`: the files belong to the root, not to a package.

## Verification

- `pnpm typecheck` exits 0 and its output shows the scripts project and then
  the packages.
- `pnpm exec tsc -p scripts/tsconfig.json --listFilesOnly | grep -F "$PWD/scripts/"` prints exactly the seven files.
- A commit staging only a `.d.mts` with a deliberate type error is refused by the `typecheck` hook; then the file is restored.
- With a deliberate type error in `scripts/test/tmpdir-setup.ts`, and then
  an unknown type name in `scripts/check-native-graph.d.mts`,
  `pnpm typecheck` exits non-zero and names it; then the file is restored.
- `pnpm install --frozen-lockfile` exits 0; the lockfile diff adds
  `@types/node` to the root importer and may re-key optional `@types/node`
  peer suffixes from 25.x to 24.x (no other package version changes).
  After a fresh install, `pnpm build`, `pnpm typecheck` and
  `pnpm test:unit -- --run` exit 0.
- With a deliberate type error staged in `scripts/dts-extensions.d.mts` alone,
  `git commit` is blocked by `typecheck` and names it; then the file is restored.
- On the pull request, the `lint` job's scripts step concludes success.

## Full reviews (reference)

Carried into implementation: drop the first, unnamed `.d.mts` commit-refusal
bullet (the later one is the check); run `pnpm test:unit --run` without `--`.

- backend: approve-with-changes (28k, 50 s), round 2 approve-with-changes (20k, 22 s).
- lang:typescript: approve-with-changes (26k, 40 s), round 2 approve (20k, 28 s).
- platform: approve-with-changes (29k, 48 s), round 2 approve (18k, 21 s).
- tui: approve-with-changes (19k, 29 s): `.mts` gate, filtered file list.
- unix: approve-with-changes (23k, 32 s): same two.
- codex: ⚠ exit 1, usage limit until 12:05.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,platform,tui,unix body-sha=7805eada4366 -->
