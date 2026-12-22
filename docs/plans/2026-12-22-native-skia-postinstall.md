---
status: done
branch: prog/follow-ups/f518-examples-native-skia-postinstall-on-fresh-checkout
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f518-examples-native-skia-postinstall-on-fresh-checkout
plan-id: p-01MAF4A0G28TW66MVT5EKJEAB7
---

# Native Skia postinstall

## Review panel

👉 **Decide:** none — approve if allowing one pinned build script is acceptable.
📍 greenrack · 1 phase · Phase 1 shipped. Panel: backend, typescript, platform, tui, unix (sonnet), codex.
**Changed by review:** cold-store and interrupted-download checks; download cost and recovery stated.
**Verdicts:** 5 approve; codex approve-with-changes, 1 carried; words 386 → 453 (×1.17); remove 0, merge 0.
📄 Full reviews: [2026-12-22-native-skia-postinstall.reviews.md](2026-12-22-native-skia-postinstall.reviews.md)

## Picture

```
pnpm native:install (examples/native)
  today:  skia postinstall ignored --> no libs/  --> pod install fails
  after:  skia postinstall allowed --> libs/     --> pod install works
  CI:     SKIP_SKIA_DOWNLOAD=1     --> postinstall downloads nothing
```

Allowing the one build script fills `libs/`; CI opts out of the download.

## Goal

A fresh checkout is ready for `pod install` in `examples/native/ios` after `pnpm native:install`, with no manual `install-skia` step.

## Non-goals

No Skia or Expo version change, no other build script allowed, no change to the root workspace's build settings. No migration step: on an already installed checkout, pnpm 10.30.2 ran the newly allowed script on the next `pnpm native:install` (observed). `pnpm native:export` and the bundles are unchanged.

## Code review

- greenrack: platform, backend (lang:typescript left out: JSON and YAML only; unix, tui left out: no command line change)

## Behaviour

- `pnpm native:install` on a fresh checkout runs `@shopify/react-native-skia`'s own postinstall, which downloads the prebuilt binaries into the package's `libs/`. No "Ignored build scripts" warning remains.
- The CI job `Native bundle` only typechecks and exports JavaScript, so its install step downloads nothing.
- A first local install downloads about 685 MB from GitHub releases (asset names only, no progress bar) and fails if a download fails. Recovery, also for a cached build without binaries: `pnpm --ignore-workspace --dir examples/native rebuild @shopify/react-native-skia`.
- Rollback: revert the PR.

## Phases

- [x] Phase 1: add `"onlyBuiltDependencies": ["@shopify/react-native-skia"]` to the `pnpm` block of `examples/native/package.json`; set `SKIP_SKIA_DOWNLOAD: '1'` on the "Install examples/native" step of `.github/workflows/ci.yaml`; close `docs/programmes/follow-ups/f518-examples-native-skia-postinstall-on-fresh-checkout.md`.

## Decision log

- 2026-12-22: allow the package's postinstall rather than chain `node …/install-skia.mjs` onto `native:install`. The script rewrites the package's `package.json` and `libs/`; run outside pnpm's build step it can write through to shared store files.
- 2026-12-22: the setting goes in `examples/native/package.json`, not `pnpm-workspace.yaml`, because `native:install` runs with `--ignore-workspace`.
- 2026-12-22: the build script fetches release assets from `github.com/shopify/react-native-skia` over HTTPS without a pinned checksum check. This is the upstream install path, already run by hand today, at the exact pinned version.
- 2026-12-22: `SKIP_SKIA_DOWNLOAD` is never set locally against the shared store: pnpm's side-effects cache could keep a "built" package with no binaries.
- 2026-12-22: the fleet pack refresh (`.adr/packs/decisions.pack`, `docs/adr/HEADS.md`, `greentopo add` output) rides this branch as its first commit.
- 2026-12-22: added `examples/native/README.md` with the recovery command (backend code review).
- 2026-12-22: the PR's `Native bundle` log is left to the PR's checks, not to a row here (implementation review).

## Verification

Fresh clones (see the note below the list); "complete" means `libs/apple/ios/*.xcframework` and four `libs/android/<abi>/`.

- Empty store, `pnpm native:install` interrupted mid-download, run again → downloads, complete, no ignored-build warning → interrupted on the iOS archive (no `libs/`); rerun exit 0 in 3m 19s, 8 iOS xcframeworks, 4 android ABIs, no warning.
- There, `expo prebuild --platform ios --no-install` then `pod install` → succeeds → both exit 0; "Pod installation complete", 103 pods, react-native-skia 2.4.18.
- Second clone, same store → complete, no download → exit 0, complete, no "Downloading Skia" line, no warning.
- Empty store, `SKIP_SKIA_DOWNLOAD=1 pnpm native:install`, `pnpm native:export` → succeed, no download; then the recovery command, variable unset → complete → install printed "Skipping Skia download"; export exit 0 (3310 iOS, 3341 Android modules); `rebuild` exit 0, complete.
- `examples/native/pnpm-lock.yaml` unchanged → unchanged.

Clones were of `2b449aaba` with the `package.json` change copied in (later only reflowed by prettier).

## Implementation review

- implementation-review: approve-with-changes, then Delta approve-with-changes; 4 fixed, 1 low wording fixed; 213k, 67 s.
- platform: approve, no findings; 71k, 56 s.
- backend: approve-with-changes (README added), Delta approve; 168k, 152 s.

## Outcome

Shipped as planned, plus `examples/native/README.md`. The host disk filled during verification; idle worktrees' dependency directories were pruned with the sweep tool.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,platform,tui,unix body-sha=60fd5dd74485 -->
