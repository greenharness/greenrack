---
status: done
branch: prog/follow-ups/f519-examples-native-nested-virtualized-list-logbox
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f519-examples-native-nested-virtualized-list-logbox
plan-id: p-01MAFQXSX6SET6PQT2P7X618S6
---

# Native example unnests its list

## Review panel

👉 **Decide:** none — approve if a list pinned at the foot of the demo screen is acceptable.
📍 greenrack · 1 phase · Phase 1 shipped. Panel: backend, typescript, react, tui, ui-design, unix (sonnet), codex (gpt-6-astra).
**Changed by review:** `flex: 1` root; the 24px inset kept; checks that list and page scroll independently.
**Verdicts:** 7 approve after round 2; 0 carried; words 397 → 483 (×1.22); remove 0, merge 0.
📄 Full reviews: [2026-12-22-native-example-unnest-list.reviews.md](2026-12-22-native-example-unnest-list.reviews.md)

## Picture

```
index.tsx today                 index.tsx after
ScrollView                      View
  AllExports                      ScrollView
    ...                             AllExports
    VirtualList  --> LogBox       VirtualList  --> no error
    nested theme
```

The list becomes the ScrollView's sibling, on the same screen.

## Goal

A Debug launch of `examples/native` shows no "VirtualizedLists should never be nested" error on the first screen or on `/bench`, and the first screen still shows the same `VirtualList`.

## Non-goals

No change to `packages/ui`: `VirtualList` is a `FlatList` on purpose, and the app chooses where it sits. No silencing of LogBox. `/bench` is checked, not edited: its `FlatList` has no `ScrollView` above it.

## Code review

- greenrack: react, lang:typescript (backend left out: no service or data; unix, tui left out: no command line change; ui-design left out: a demo app reuses existing components)

## Behaviour

- The first screen keeps the list with the same four rows, 40px cap and label. It now stays at the foot of the screen, above the home indicator, while the page scrolls above it. Before, it was near the end of the page.
- The list still scrolls on its own.
- Rollback: revert the PR.

## Phases

- [x] Phase 1: move the `VirtualList` and `ROWS` from `examples/native/src/AllExports.tsx` to `examples/native/app/index.tsx`, below the `ScrollView`, both in a `View` with `flex: 1` (without it the page cannot scroll). The list sits in a `SafeAreaView` (`react-native-safe-area-context`, `edges={['bottom', 'left', 'right']}`) with `paddingHorizontal: SPACING_PX.lg` from `@greenharness/greenrack-tokens/keys`, the 24px `PageShell` gave it. Correct the `AllExports` comment, which says it renders every export; close `docs/programmes/follow-ups/f519-examples-native-nested-virtualized-list-logbox.md`.

## Decision log

- 2026-12-22: not an outer `FlatList` with the page as its header. React Native then renders the inner list as a plain view, so it would no longer scroll.
- 2026-12-22: not `scrollEnabled={false}`: it would add a prop to the public `VirtualList` and leave rows 2 to 4 unreachable.
- 2026-12-22: not a route of its own: it would take the list off the first screen.
- 2026-12-22: `scripts/test/native-example-exports.test.ts` reads `app/` as well as `src/`, so the export stays covered.

## Verification

iPhone 17 Pro simulator, iOS 26.5, the Debug app f515 built (native dependencies unchanged since; only JavaScript changes here), Metro serving this branch.

- Before the change, launch → the error is logged with a stack naming `VirtualList` → 1 error, `VirtualList.native.tsx:92` ← `AllExports.tsx:183` ← `app/index.tsx:7`; LogBox showed it
- After, launch the first screen → no error; the list shows at the foot above the home indicator, its left edge on the page text's → 0 errors; list at y 800–840 of 874, 34 above the screen edge, x 24 as the title; no scroll parent
- After, swipe up on the list → a later row appears and the page does not move → list offset 132, Row 4 in view, page offset 0 (scrolled by code, see below)
- After, scroll the page to its end → "Nested light theme" shows above the list, which has not moved → page offset 4479, "Nested light theme" at y 725–768, list still at 800 (scrolled by code)
- After, open `/bench` → no error → 0 errors, rows rendered
- `pnpm exec vitest run --project=unit scripts/test/native-example-exports.test.ts`, `pnpm typecheck:native:example`, eslint on the two files → each exits 0 → 68 tests passed; tsc 0; eslint 0

Touch injection does not work on this simulator (`idb`: "No Legacy HID port found"), so both scroll checks called `scrollTo` / `scrollToEnd` through the Metro debugger and measured the views. No finger swipe was tried.

The title sits at the same place under the header before and after (screenshots), so the `ScrollView` keeps its top inset.

## Implementation review

- implementation-review: approve, no findings; 103k, 49 s.
- react: approve, no findings; 66k, 37 s.
- lang:typescript: approve, no findings; 63k, 23 s.

## Outcome

Shipped as planned. Checked on iOS only, in portrait.

<!-- panel: repos=greenrack reviewers=backend,lang:typescript,react,tui,ui-design,unix body-sha=7a81bfdf4af4 -->
