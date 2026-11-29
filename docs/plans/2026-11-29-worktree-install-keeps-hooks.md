---
status: done
branch: prog/follow-ups/f134-worktree-install-rebakes-hooks
repos: [greenrack, duro-app, decisions]
adrs: []
plan-id: p-01M8JE1GX4XT17F83ZD5C1B8SD
---

# f134: a worktree install keeps the shared hooks

## Review panel

👉 **Decide:** none — approve if dropping the init (not bumping) is the fix, since hooks belong to the machine.
📍 greenrack, decisions (duro-app by pointer) · 2 phases · 2 PRs · next: Phase 1, the one-line `prepare` edit. Panel: backend, lang:typescript, unix, tui (all opus).
**Changed by review:** a control run in a scratch clone and the common-dir hooks path; the one-time re-bake; the ticket Resolution is Phase 2.
**Verdicts:** round 1: 4 approve-with-changes; round 2: 4 approve; 0 carried; words 285 → 460; remove 1 (accepted), merge 0.

## Picture

```
 pnpm install (worktree) --> prepare --> before: greengate init  --> re-bakes .git/hooks
                                                (node_modules 4.11, shared by every worktree)
                                         after: keeps the package builds and drops the init
 hooks: `greengate install` once per machine, template dir covers fresh clones
```

## Goal

A `pnpm install` in a worktree of greenrack no longer rewrites the hooks every
worktree shares. Today `prepare` runs `greengate init` from node_modules (the
pinned devDependency `^4.11.0`); it bakes `BAKED=<worktree>/node_modules/...`
while the machine runs a newer greengate, and the next land refuses
`evidence-missing`. Ticket f134.

## Non-goals

- The `@greenharness/greengate` devDependency and the lockfile stay: bumping
  would only last until the machine moves a minor, since a built-in gate's stamp
  token carries major.minor.
- No change to greengate itself, nor to the machine's hooks template.
- No CI guard against putting the init back: accepted; a re-bake shows as `evidence-missing` at the next land. The devDependency stays for the reason above; no script calls its `.bin/greengate` after this change.
- duro-app gets the same `prepare` edit in its own pointer plan (duro-app-wt-f134).

## Code review

- greenrack: none — one npm script line, no reviewed code
- duro-app: none — one npm script line, no reviewed code (pointer plan in duro-app-wt-f134)
- decisions: none — markdown only (the ticket Resolution)

## Behaviour

- `package.json` `prepare` keeps the package builds and drops the init.
- Hooks already baked from a worktree's node_modules are re-baked once with `/usr/local/bin/greengate install` (a `BAKED=` path into a removed worktree would break every hook).
- Hooks come from `greengate install` (machine binary, baked to
  `/usr/local/bin/greengate`) and `init.templateDir` for fresh clones; no
  install script calls node_modules greengate. A clone gets the template's unbaked
  shims, which fall through to the PATH binary; the one-time fix without the
  template dir is `greengate install`.

## Phases

- [x] Phase 1 — drop `greengate init` from `prepare`: `package.json`
- [x] Phase 2 — ticket Resolution and map line (decisions): `docs/programmes/follow-ups/f134-worktree-install-rebakes-hooks.md`, `docs/programmes/follow-ups/map.md`

## Decision log

- 2026-11-29 — drop the init, do not bump: the stamp token carries major.minor, so a bump re-splits at the next machine minor; hooks are a machine concern (`greengate install`, template dir).

## Verification

- Phase 1 control (scratch clone, old `greengate init` from node_modules 4.11.0): hooks dir `git rev-parse --git-path hooks` (the common dir; a worktree's `.git` is a file) → hooks change, `BAKED=` names node_modules → changed (`__GREENGATE_BIN__` to the node_modules path, hash aa92431a to 11f7a15b)
- Phase 1: `pnpm install --frozen-lockfile` with the edit in a worktree, rc 0, sha256 of the six common-dir hooks before and after `diff` exits 0 → identical, `BAKED=/usr/local/bin/greengate` both times → observed 2026-11-29: rc 0, `diff` exit 0, one sha256 (781551eb) for all six hooks, `BAKED=/usr/local/bin/greengate`; `git status --short` showed only `package.json`
- Phase 1: `BAKED=` in the common hooks right before the land, after the install → `/usr/local/bin/greengate`, so the land stamps and checks the same greengate version → observed 2026-11-29 (the land's own result is the PR record)

## Outcome

Shipped: `greengate init` leaves `prepare` in greenrack and duro-app; a worktree install leaves the shared hooks unchanged. Found: duro-app's shared hooks were baked to `duro-app-wt-preview-after`'s 4.11 and were re-baked once with `/usr/local/bin/greengate install`. The plan's Verification rows were filled in place after the panel, so the body-sha was refreshed.

## Implementation review

- implementation-review: approve-with-changes; the two findings (unfilled Verification results, unticked phase) fixed in this closing commit; opus, about 62k tokens, 31 s.

<!-- panel: repos=greenrack,decisions reviewers=backend,typescript,unix,tui body-sha=ef3d3e3e5c20 -->
