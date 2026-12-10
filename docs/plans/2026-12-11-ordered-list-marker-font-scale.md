---
status: active
branch: prog/follow-ups/f20-ordered-list-marker-scales-with-font
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f20-ordered-list-marker-scales-with-font
plan-id: p-01M9H32WHBRQVCW00TA12F41JT
---

# OrderedList marker scales with font

## Review panel

👉 **Decide:** none — approve if a font-scaled cell is enough without a cap.
📍 greenrack · 1 phase · next: Phase 1. Panel: backend, lang:typescript, react, ui-design, tui, unix (sonnet).
**Changed by review:** hook test with only `react-native` mocked; mocks and assumptions named; re-render and no cap stated.
**Verdicts:** round 2: 6 approve (backend approve-with-changes, low only); carried: device check at scale 1, 1.5, 2, a ticket id for the follow-up, "9." and "10." fit check on a device; words 132 → 195 (×1.48, test and wording additions).

## Goal

On native, the OrderedList number cell is `sizes.listMarkerW` times the system font scale, so "10." fits and "9." and "10." stay aligned under a larger text size. Web is unchanged.

## Non-goals

The web cell (`1.625em`); a new token; other components.

## Code review

- greenrack: backend, lang:typescript, unix, tui, react, ui-design

## Behaviour

`useFontScale` returns 1 on the web and `useWindowDimensions().fontScale` on native; the native marker's `minWidth` is `SIZES_PX.listMarkerW * fontScale`, for `bodySm` and `bodyMd` alike (a token times a runtime scale, rule 4). It assumes the text scales with the system font. `useWindowDimensions` re-renders the list when the setting changes. No cap is added.

## Verification

- `pnpm vitest run --project=unit packages/ui/test/ordered-list-native.test.ts`: native cell 26 at scale 1, 52 at scale 2, web `1.625em` at any scale (the OrderedList tests mock `useFontScale`, `../platform` and the styles).
- `packages/ui/test/ordered-list-font-scale-native.test.ts` mocks only `react-native` (`useWindowDimensions` giving `fontScale` 2), imports `useFontScale.native` and asserts 2; the web `useFontScale` returns 1.
- `pnpm typecheck:native`, `pnpm eslint` on the touched files: clean.

## Phases

- [ ] Phase 1 — hook, style, test and changeset: `packages/ui/src/components/OrderedList/OrderedList.tsx`, `packages/ui/src/components/OrderedList/styles.css.ts`, `packages/ui/src/components/OrderedList/useFontScale.ts`, `packages/ui/src/components/OrderedList/useFontScale.native.ts`, `packages/ui/test/ordered-list-native.test.ts`, `packages/ui/test/ordered-list-font-scale-native.test.ts`, `.changeset/ordered-list-marker-font-scale.md`

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,ui-design,tui,unix body-sha=07272e9e86c6 -->
