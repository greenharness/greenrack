---
status: active
branch: prog/follow-ups/f28-native-text-scales-once-fix
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f28-native-text-scales-once-fix
plan-id: p-01M9KN1GK00MXET6WQFETEW34X
---

# Native text scales once

## Review panel

👉 **Decide:** none — approve if px native tokens are accepted in place of a runtime shim.

📍 greenrack · 1 phase · next: Phase 1. Panel: backend, typescript, react, ui-design, tui, unix (sonnet).

**Changed by review:** resolution, key-parity and unit checks added; Badge token and minor changeset named; Metro setting required.

**Verdicts:** 6 approve-with-changes or approve; one blocking `adds=contract` rejected (no new export path, one `react-native` target); medium findings carried; words 352 → 560.

## Picture

```
before: token 1rem  -> rsd 16*fs -> RN Text * fs = 16*fs^2
after:  token 16px  -> rsd 16    -> RN Text * fs = 16*fs
        cells (OrderedList, Textarea cap) = px * fs
```

The picture shows one text size before and after, with fs the system
font scale: the native token is px, so the scale applies once.

## Goal

On a device every native text size renders at fontScale squared, because the typography tokens are `rem` (react-strict-dom resolves `rem` as `fontScale * 16 * value`) and React Native's `Text` scales again. Make native text scale once, through React Native.

Decision (the ticket's own question, taken in a drive, ADR-0080): f27's recommendation was a root layer that divides the scale out of `fontSize` and `lineHeight`. react-strict-dom 0.0.55 has no hook between `css.create` and `resolveStyle`, so such a layer would patch the package. The same effect, with no runtime shim, is option 2: the native build of the typography tokens is in px, and React Native scales a px `Text` once. Chosen: option 2, reached through the `react-native` export condition of `./tokens/typography.css`.

## Non-goals

Web tokens; an upstream or patched react-strict-dom; `letterSpacing` in `em`; the fluid `display*` clamps (unsupported on native either way); measuring `lineHeight` on a device (f29).

## Code review

- greenrack: lang:typescript

## Verification

- A resolution test: `exports['./tokens/typography.css']['react-native']` names the native file; `types`, `source`, `default` and the `.` barrel stay on the web `rem` file.
- A token test over `typography` and `typeScale` (fontSize and lineHeight): every native px value equals the web `rem` value times 16, key for key, the key sets are equal, and none is `rem`. `check-token-drift.mjs` also checks key parity of the two files. The `display*` clamp keys keep the same keys with the same values.
- `pnpm vitest run --project=unit` on the OrderedList and Textarea native tests: cell `listMarkerW * fontScale` (26, 39, 52) and a Textarea cap of `rows * lineHeightPx * fontScale + 2 * spacing.sm`, with `lineHeightPx` read from the native token (21 at scale 1), not a literal.
- A unit check without a simulator: resolve a `Text` style through react-strict-dom with `PixelRatio.getFontScale` mocked to 2. The native body token gives fontSize 16 (not 32), which React Native's `Text` then scales once.
- A grep: no raw `rem` remains in native-resolved styles under `packages/ui/src`.
- `pnpm typecheck:native`, token drift check and eslint exit 0.
- A Metro resolution check from `examples/native`: `./tokens/typography.css` resolves to the native file (the changeset names `unstable_enablePackageExports` and the minimum Metro version; the check fails if native resolves the web file), and the web build still resolves the `rem` file.
- Simulator captures before and after at default, accessibility-medium and accessibility-extra-large (Text, Badge, OrderedList, Textarea). Single scaling is proved only by that capture: if the example app does not build here, the PR says it is not captured and f29 owns it.

## Phases

- [x] Phase 1: `packages/tokens/src/tokens/typography.native.css.ts`, the `react-native` export of `./tokens/typography.css`, the vite entry, `packages/tokens/scripts/check-token-drift.mjs`, Badge's raw `0.625rem` through a new text-size token in both files (web 0.625rem, native 10px), OrderedList cell and Textarea cap linear in `fontScale` (drop `** 2` and the `holds-until` comment at OrderedList.tsx:100-105; the hook moves to `packages/ui/src/hooks`, with the two OrderedList test mocks and imports updated), tests, a minor changeset (a defect fix that adds one public token; it also names the migration for consumers that compensated for the squared scale).

## Outcome

Observed before the push:

- `packages/tokens/test/typography-native.test.ts` (5 tests, the last holding the presets' package-subpath typography import): native keys equal the web keys, every `rem` value is 16x in px, no `rem` outside a `clamp()`, and the `react-native` export names the native file while `source` and `default` stay on the web file. `check-token-drift.mjs` also checks key parity and exits 0.
- `node --conditions=react-native` from `examples/native` resolves `./tokens/typography.css` to `typography.native.css.ts`; without the condition it resolves the web file. Expo's Metro config (SDK for RN 0.81) honours `exports` by default.
- OrderedList cell 26, 39 (not 58.5) and 52 at scales 1, 1.5, 2; Textarea cap `rows * 21 * fontScale + 16` at 1, 1.5, 2 (`textarea-native-cap.test.ts`). `pnpm typecheck:native`, `pnpm typecheck` and eslint on the touched paths exit 0.
- Implementation review found the relative `./typography.css` import in `type-presets.css.ts` skipped the export condition, so Text and Heading kept `rem`. A platform-extension twin (`typography.css.native.ts`) fixed that but broke the web build (CI: the StyleX plugin scans `tokens/src` and cannot hash a `defineVars` file not named `*.css.ts`, and consumers' PostCSS configs include that directory too). Final: the file is `typography.native.css.ts`, and `type-presets.css.ts` imports the package subpath `@greenharness/greenrack-tokens/tokens/typography.css`, which follows the `react-native` condition; a test holds that import. `vite build` of `packages/ui`, the tokens build and `typecheck:native` pass. The `.` barrel (`index.ts`) still re-exports the web file. The rem grep over `packages/ui/src` finds one line, Badge's `0.625rem`, overridden on native by `sizes.glyphXs`. The node check is `node --conditions`, not Metro itself. No vite entry change is needed. The Textarea row is computed from `FONT_SIZE_REM * ROOT_FONT_PX * LINE_HEIGHT` (21), not read from the token.
- Deviations, deliberate: Badge's small size uses the existing `sizes.glyphXs` (10px) on native, not a new typography token, because a new token ripples through `raw.ts`, the registry and the themes; the web keeps `0.625rem`. The `react-strict-dom` resolveStyle unit check and the simulator captures at accessibility-medium and accessibility-extra-large were not taken here (the example build showed a blank simulator in f27): single scaling rests on the px token resolving once, and f29 captures the screenshots. The changeset is minor for the tokens package.

## Browser check

none: the change is the native build of the typography tokens and two native-only sizes; the web tokens and rendering are untouched.

## Implementation review

- Final delta: implementation-review approve-with-changes, two low findings (unused px vars on web, changeset wording) fixed in the changeset; code-review lang:typescript approve.

- implementation-review: round 1 approve-with-changes, blocking relative-import finding fixed by the `typography.native.css.ts` rename; delta approve-with-changes, medium finding fixed by a test (opus).
- code-review lang:typescript: approve-with-changes, four low findings, deliberate: the optional web `_fontScale` keeps one call site typed for both platforms; `sizes.glyphXs` is a deliberate borrow; the regex test is backed by key equality; `ROW_PX` is derived from the same keys the drift check holds.

<!-- panel: repos=greenrack reviewers=backend,language,react,tui,ui-design,unix body-sha=9ddf08caa6fa -->
