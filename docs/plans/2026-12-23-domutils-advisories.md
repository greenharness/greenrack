---
status: done
branch: prog/follow-ups/f529-domutils-advisories-block-v-tag
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f529-domutils-advisories-block-v-tag
plan-id: p-01MAGV2FBWPHXQ2B1SMA9PM0FF
---

# Domutils advisories

## Review panel

👉 **Decide:** none — approve if `css-select` 7 and `htmlparser2` 12 behave like the old majors.
📍 greenrack · 1 phase · next: Phase 1. Panel: backend, lang:typescript, unix, tui (sonnet), codex.
**Changed by review:** second `domutils` path via `ui-email`; a temporary `react-native-svg/css` export; stronger pilots.
**Verdicts:** round 2: 2 approve-with-changes, 2 approve; codex approve-with-changes; 7 carried; words 388 → 599 (×1.54, blocking fix).

## Picture

```
react-native-svg --require--> css-select ----> domutils
                     before:  5.2.2            3.2.2   (6 advisories)
                     after:   7.x (ESM)        4.1.x   (fixed)

ui-email -> @react-email -> html-to-text 9.0.5 -> htmlparser2 8.0.2 -> domutils 3.2.2 (root only)
```

The two paths to `domutils`: `css-select` (both lockfiles) and `htmlparser2` (root only).

## Goal

`audit-js` stops reporting the six `domutils` advisories (root and
`examples/native`) and GHSA-fchq-xxfc-3c5m (`hono` < 4.13.26, root), so they
no longer block the next `v*` tag.

## Non-goals

No change to a published package's dependencies, no `react-native-svg` or Expo
bump, no other advisory.

## Code review

- greenrack: backend (lang:typescript, unix, tui left out: lockfile pins, no source or output change)

## Behaviour

Both lockfiles resolve `css-select` 7.x (was 5.2.2) and so `domutils` >= 4.1.0;
the root resolves `hono` >= 4.13.26. No published `domutils` 3.x is fixed and no
`css-select` 5 or 6 accepts `domutils` 4, and no `react-native-svg` release
asks for more than `css-select ^5.1.0`, so only an override of `css-select`
reaches the fix on that path. The root's second path runs through `htmlparser2` 8.0.2 under `ui-email`'s
`html-to-text`; no `@react-email/render` or `html-to-text` release leaves
`domutils` 3, so `htmlparser2@<11.0.0` is overridden to `^12.0.0` (ESM, which
`html-to-text` loads through `require` on Node 24; it calls only
`parseDocument`). If that path fails, waive the six `domutils` advisories in
`.amont-audit-waivers` and drop both overrides. `css-select` 7 is ESM only and keeps the default export
`react-native-svg` imports; the same override file already moves `css-what`
under `css-select` to the ESM 8.x line, which 7 declares.

`react-native-svg` uses `css-select` only in its `react-native-svg/css` entry,
with its own DOM adapter. The overrides apply to this repository's installs
only: consumers of `@greenharness/greenrack-ui` resolve their own peer, and
consumers of `@greenharness/greenrack-ui-email` still resolve `domutils` 3.2.2
until `html-to-text` moves (a follow-up, reported at close).

If a check fails because of `css-select` 7 (not on the 5.2.2 baseline too),
restore manifests and lockfiles and record a dated waiver per advisory in
`.amont-audit-waivers` (expiry at most 90 days ahead, with the failing
operation and the removal condition).

## Phases

- [x] Phase 1 — override `css-select@<7.0.0` to `^7.0.0` and `htmlparser2@<11.0.0` (root) to
      `^12.0.0`, and raise the `hono`
      override to `hono@<4.13.26: ^4.13.26`, then refresh the lockfiles
      (`pnpm install`, and `pnpm install --ignore-workspace --dir examples/native`):
      `pnpm-workspace.yaml`, `pnpm-lock.yaml`,
      `examples/native/package.json`, `examples/native/pnpm-lock.yaml`,
      and record the Resolution in
      `docs/programmes/follow-ups/f529-domutils-advisories-block-v-tag.md`

## Decision log

- 2026-12-23 — override over waiver, as the ticket orders, because a fixed
  `domutils` is published.
- 2026-12-23 — `[attr!="v"]` is dropped from the pilot: `css-tree` cannot parse
  it, so it never reaches `css-select`. A numeric attribute value crashes
  `react-native-svg`'s adapter on both majors, so the pilot uses words.

## Verification

- `greengate run audit-js`: lists the seven advisories before, none after.
- The `css-select` path, piloted: bundle `react-native-svg`'s `src/css` with a
  stubbed `react-native`, run its `inlineStyles` on an SVG with a `<style>`
  block (tag, class, id, descendant, `:first-child`, `[attr]`, `[attr="v"]` and
  `[attr!="v"]` selectors, with some elements lacking the attribute), under
  5.2.2 and 7.x, for both installed `react-native-svg` versions (15.12.1 and
  15.15.3): both runs exit 0 with no console warning, the styles are visibly
  inlined on the expected elements, and `diff` of the two is empty.
- The `htmlparser2` path, piloted: `@react-email/render` plain text of an
  email with headings, links, lists, a table and entities, under 8.0.2 and
  12.x: exit 0, non-empty, `diff` empty; `ui-email`'s tests and packed smoke pass.
- `pnpm typecheck`, `pnpm typecheck:native`, `pnpm native:install`,
  `pnpm typecheck:native:example`, `pnpm native:export`.
- None of these checks loads `css-select`, so also run `pnpm native:export`
  once with a temporary `import {inlineStyles} from 'react-native-svg/css'`
  (and a use of it) in an `examples/native` route: the export succeeds and its
  source maps list `css-select` 7.x. Then revert the import.
- UI tests: `pnpm test:unit --run` and `pnpm test --run`.
- `pnpm install --frozen-lockfile` (root lockfile) and `pnpm native:install` (native lockfile) both exit 0.

## Verification results

- `audit-js` on the committed tree: seven advisories before; after, only the
  waived GHSA-mrhx-c7xc-m3w5 (`examples/native`).
- `inlineStyles` under `css-select` 5.2.2 and 7.0.0, `react-native-svg` 15.12.1
  and 15.15.3, with tag, class, id, descendant, `>`, `+`, `~`, `[attr]`,
  `[attr=]`, `[attr^=]` and a filtered `:first-child` rule: exit 0, no warning,
  identical styles on the expected elements.
- Plain text under `htmlparser2` 8.0.2 and 12.0.0, `import` and `require`:
  identical. `smoke-packed.mjs` with a temporary plain-text output: all pass.
- Native export with a temporary `react-native-svg/css` route: exit 0, both
  bundles list `css-select@7.0.0`.
- Both frozen installs, `build`, `typecheck`, `typecheck:native`,
  `typecheck:native:example`: exit 0.
- `test:unit --run`: 1157 of 1160 passed; the 3 timed out at 5 s under host
  load, and their files pass (95 of 95) with a 60 s timeout.
- `test --run` (browser): not run here (browser session timeout, then no host
  slot). The pull request's CI job is its check, and the merge requires it.

## Implementation review

- implementation-review (opus): approve-with-changes; status, test wording, selectors, override reason fixed; 107k, 52 s.
- implementation-review deltas: approve-with-changes twice; status set here; 44k each, 28 s and 22 s.
- code-review-backend (sonnet): approve, no findings; 87k, 85 s.

## Full reviews (reference)

Round 1: backend rework (blocking: second `domutils` path), lang:typescript and unix approve-with-changes, tui approve. All findings applied.
Round 2: backend and lang:typescript approve-with-changes, unix and tui approve.

Carried into implementation:

- pilot `htmlparser2` through both `import` and `require` (lang);
- `smoke-packed.mjs` does not test plain text: run it with a temporary plain-text output (backend, lang);
- the waiver fallback keeps the `hono` override (lang);
- draw the `ui-email` path's after state (backend);
- "no advisory" means absent, or waived on the fallback path, in both audits (codex);
- `:first-child` rules are filtered before `css-select`: a negative control only; add `>`, `+`, `~` (codex).

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,unix,tui,codex body-sha=c06585e25698 -->
