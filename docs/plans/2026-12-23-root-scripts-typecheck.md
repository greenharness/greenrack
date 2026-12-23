---
status: done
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

- [x] Phase 1 — add the project and wire it: `scripts/tsconfig.json`,
      `package.json`, `pnpm-lock.yaml`, `.github/workflows/ci.yaml`,
      `greengate.conf`

## Decision log

- 2026-12-23 — a project under `scripts/` over widening a package's
  `include`: the files belong to the root, not to a package.
- 2026-12-23 — `lib: ["ES2020"]` in the scripts project, from the code
  review: without it the DOM globals typecheck in Node scripts.

## Verification

Run on the final tree, rebased onto `9a2209227`.

| Input                                                                            | Expected                                 | Actual                                                                                           |
| -------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `pnpm typecheck`                                                                 | exit 0, scripts first, then the packages | exit 0; `typecheck:scripts`, then 7 packages `Done`                                              |
| `pnpm exec tsc -p scripts/tsconfig.json --listFilesOnly`, filtered to `scripts/` | the seven files                          | exactly those seven                                                                              |
| `export const probe = document.title` in `scripts/test/tmpdir-setup.ts`          | fails: no DOM types                      | exit 2, `tmpdir-setup.ts(78,22): error TS2584`                                                   |
| `export const probe: number = "x"` in `scripts/test/tmpdir-setup.ts`             | `pnpm typecheck` fails and names it      | exit 2, `tmpdir-setup.ts(78,14): error TS2322`                                                   |
| `export const probe: NoSuchType` in `scripts/check-native-graph.d.mts`           | same                                     | exit 2, `check-native-graph.d.mts(11,21): error TS2304`                                          |
| the same line staged in `scripts/dts-extensions.d.mts` alone, then `git commit`  | refused by `typecheck`                   | exit 1, HEAD unmoved, `dts-extensions.d.mts(3,21): error TS2304`                                 |
| `pnpm install --frozen-lockfile`                                                 | exit 0                                   | exit 0                                                                                           |
| lockfile diff against main                                                       | root `@types/node`, peer suffixes only   | root `@types/node` 24.13.3; one extra `vite@6.4.6` entry keyed on it; no package version changes |
| `pnpm build`                                                                     | exit 0                                   | exit 0                                                                                           |
| `pnpm test:unit --run --testTimeout=60000 --hookTimeout=60000 --maxWorkers=3`    | exit 0                                   | exit 0, 76 files, 1160 tests                                                                     |

The probed files were restored. An earlier unit run at the default 5 s timeout
had timeouts at a host load above 500; the longer timeout is for that load.

## Implementation review

- implementation-review: round 1 approve-with-changes (82k, 49 s), Delta approve (34k, 68 s); plan results recorded, duplicate check dropped.
- backend: approve-with-changes (35k, 45 s), Delta approve-with-changes (19k, 30 s); comment added, DOM probe run and recorded.
- lang:typescript: approve-with-changes (48k, 39 s), Delta approve (15k, 19 s); reason and `lib` added.
- platform: approve (46k, 35 s), Delta approve (18k, 22 s).

## Full reviews (reference)

Carried into implementation, and applied in Verification: one `.d.mts`
commit-refusal check, and `pnpm test:unit --run` without `--`.

- backend: approve-with-changes (28k, 50 s), round 2 approve-with-changes (20k, 22 s).
- lang:typescript: approve-with-changes (26k, 40 s), round 2 approve (20k, 28 s).
- platform: approve-with-changes (29k, 48 s), round 2 approve (18k, 21 s).
- tui: approve-with-changes (19k, 29 s): `.mts` gate, filtered file list.
- unix: approve-with-changes (23k, 32 s): same two.
- codex: ⚠ exit 1, usage limit until 12:05.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,platform,tui,unix body-sha=7805eada4366 -->
