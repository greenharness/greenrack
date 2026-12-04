---
status: done
branch: feat/text-forwards-aria (PR 1), feat/ordered-list (PR 2), feat/greenrack-ordered-list (duro-app)
repos: [greenrack, duro-app]
adrs: []
plan-id: p-01M8ZN7032P9E5F5DPJ630S6NJ
---

# Text forwards aria props; a new OrderedList; duro-app adopts both

## Review panel

📄 Full reviews: [2026-12-04-text-aria-ordered-list.reviews.md](2026-12-04-text-aria-ordered-list.reviews.md)

👉 **Decide:** none. Approve if a compound `OrderedList` (option 1) plus forwarding `aria-*`/`id` on Text is the shape you want.
📍 greenrack, duro-app · 3 phases · 3 PRs · 2 releases · next: Phase 1. Panel: all 8 seats on sonnet, then codex.
**Changed by review:** numbering via index context; native-safe single-string marker and native mount; RSD native drops `aria-describedby`/`aria-current`.
**Verdicts:** round 2 4 approve, 4 approve-with-changes; backend re-run approve-with-changes; formatting delta 2 approve, 2 approve-with-changes; 18 carried; words 1608 → 2029 (×1.26, Codex's high fixes exempt); remove 0, merge 0.

## Picture

```
 today (duro-app NumberedSteps)       after this plan
 ------------------------------       ---------------
 <html.ol role=list>                  <OrderedList.Root>
   <html.li role=listitem>              <OrderedList.Item>
     <html.span aria-hidden>              [Text aria-hidden "1."]
       <Text "1."/>                       [content, minWidth 0]
     <Text step/>                       </OrderedList.Item>

 <Text aria-hidden> --> dropped       <Text aria-hidden> --> in the DOM
```

A step number used to be hand-drawn by every app inside its own
aria-hidden wrapper because Text dropped the attribute. After this plan,
Text keeps the attribute and OrderedList draws, hides and aligns the number (hidden on web only; native keeps it announced).

## Goal

Two gaps found while building duro-app's guided certificate page (duro-app
PR #207):

1. `Text` (`packages/ui/src/components/Text/Text.tsx`) renders only its seven
   declared props. `<Text aria-hidden>` compiles, because TypeScript does not
   check hyphenated JSX attributes, but the attribute never reaches the DOM.
   There is no `Text.native.tsx`: the one file runs on both platforms.
   Text will forward the declared attributes into RSD on both platforms.
   RSD 0.0.55 native maps `aria-hidden`, `aria-label` and `id` (as
   `nativeID`), but drops `aria-describedby` and `aria-current` in
   `useNativeProps`; its attribute allowlist is not a support guarantee.
2. react-strict-dom resets `listStyle: 'none'` on every `ol`/`ul` on the web,
   so a numbered list shows no numbers. `Prose` restores markers only for
   rendered Markdown (web CSS, nothing on native), `SteppedList` is a
   drill-down picker, and `List` is for interactive rows (its meta says
   "Simple text lists without interaction — use Stack with Text").

Facts settled before planning:

- The repository is `~/Developer/Perso/greenrack` (github
  greenharness/greenrack). The latest tag is **v7.13.1**, not 7.11.0.
  duro-app depends on `^7.11.0`.
- #260 (Field.Row fix) is merged after v7.13.1 and not released yet, so the
  first tag below ships it too.
- A release is a `v7.x.y` tag on the merge commit (`release.yaml` publishes
  from the tag). The changelog is one `.changeset/<slug>.md` per PR. The
  GitHub release notes are empty, and the changesets are never collected.
- PR 2 needs PR 1: the number is a `<Text aria-hidden>`. They land in that
  order.

## API options for the list (recommendation first)

1. **Recommended: a new compound `OrderedList.Root` / `OrderedList.Item`.**
   - Items take any ReactNode, so `<Trans>` and `<strong>` work.
   - `Item` takes `aria-current` (duro's hidden wizard list needs it).
   - `Root` takes `start` (default 1), `gap` (Stack's `SpacingKey` type, default
     `xs`) and `variant` (`bodySm` | `bodyMd`, default `bodyMd`; marker and
     text share it).
   - The number comes from the child's position in `Children.toArray`, which
     skips `false`/`null`. A Fragment counts as one item; the meta says so.
     `Root` wraps each child in an index context provider and `Item` reads it
     (no `cloneElement`, so wrapped Items still number). `Item` outside a
     `Root` throws; meta `anatomy.required` is `["Root","Item"]`.
2. `NumberedList items={ReactNode[]}`. It is the simplest and has no index
   pitfall, but an item cannot carry its own props (`aria-current`, a key)
   without turning `items` into objects.
3. `List.Root ordered`. It reuses a name, but `List` is a list of buttons and
   links with selection and keyboard handling. A static variant would blur
   that contract, and `List.meta` sends static text elsewhere today.

The rest of the plan builds option 1.

## Non-goals

- An unordered (bullet) list component, nested lists, or `reversed`.
- Changing `Prose`, `SteppedList` or react-strict-dom's reset.
- Forwarding `data-*`, `role`, event handlers or `style` on `Text`.
- duro-app's emails (`app/lib/emails/*`): they render with greenrack-ui-email.

## Code review

- greenrack: backend, lang:typescript, react, ui-design, architect (unix and tui left out: no CLI code or output change, the cli package only gets a regenerated `registry.json`)
- duro-app: backend, lang:typescript, react, ui-design (architect left out: a dependency bump and two call sites swapped, no new module or contract)

## Behaviour

**Text (PR 1, minor):**

- `TextProps` gains `id` and the ARIA global attributes in one owned list,
  `ARIA_KEYS`: `aria-hidden`, `aria-label`, `aria-labelledby`,
  `aria-describedby`, `aria-details`, `aria-live`, `aria-atomic`,
  `aria-busy`, `aria-current`, `aria-owns`, `aria-keyshortcuts` (RSD's span
  types have no `aria-relevant`). Each value type comes from RSD's span props;
  `aria-hidden="yes"` is a type error.
- At runtime, a rest prop is forwarded when it is `id` or in `ARIA_KEYS`
  (one `Set`, built from the same list), on all three `as` branches (`span`,
  `p`, `div`). Every other prop is dropped, `aria-checked` included.
- Role-specific attributes (`aria-checked`, `aria-expanded`…) are left out:
  they never fit the generic or paragraph role Text renders. 🧑 The person
  chose this narrowing on 2026-12-04, before v7.14.0, over every `aria-*` of
  RSD's span (the interface review's finding).
- TypeScript does not check hyphenated JSX attributes, so a left-out key
  still compiles in JSX and is dropped. Every listed attribute is now
  forwarded, so on the web the silent case is gone for them; on native RSD
  still drops `aria-describedby` and `aria-current`.
- `Text.meta.ts` says:
  - `aria-hidden` is for a decorative glyph or a duplicate of nearby text;
  - On web, do not use `aria-label` or `aria-labelledby` to name generic plain text (ARIA prohibits it); keep the
    visible wording meaningful. On native, RSD maps `aria-label` to
    `accessibilityLabel`. Document that `aria-describedby` and
    `aria-current` reach RSD but have no native mapping in RSD 0.0.55.
  - A form field's hint or error is `Field.Description` / `Field.Error`, not Text with an `id` (a `whenNotToUse` entry).

**OrderedList (PR 2, minor):**

- Markup:
  - `Root` renders `html.ol role="list"` with no margin or padding, as a
    flex column with `gap` from `spacing.*`.
  - Each `Item` renders `html.li role="listitem"`, as a flex row with gap
    `spacing.xs`. It holds two cells:
    - the marker, `<Text as="div" align="end" aria-hidden variant>{`${ordinal}.`}</Text>`
      (a span ignores text-align), in the default text colour, in a cell
      with the variant's type preset, `fontVariant: 'tabular-nums'`,
      `flexShrink: 0` and a minimum width, so "9." and "10." line up. On the
      web the minimum is `1.625em`, which grows with the text (26px at
      `bodyMd`); on native it is `sizes.listMarkerW`, a new size token of
      26px, its default-size equal (as `fieldErrorReserve` is for its web
      calc). Native alignment holds at the default text size. A spacing
      token is not borrowed as a width
      (`design-system.a-missing-token-is-added-not-approximated`);
    - the content, in a cell with `flex: 1` (as Panel and SteppedList do),
      `minWidth: 0` and `overflowWrap: 'break-word'`. Wrapped lines therefore
      sit under the text, not under the number, and a long word wraps at
      390 px.
  - The marker is a separate cell rather than a CSS counter or `::marker`,
    because react-strict-dom supports neither on native.
- Assistive technology:
  - On the web the marker is `aria-hidden`: the explicit `role="list"` keeps
    the position announcement ("1 of 5") in Safari/VoiceOver despite
    `list-style: none`.
  - On native (`isNative` from `src/platform.ts`) the marker is not hidden.
    React Native announces no list position, so hiding the number would drop
    it. This is a deliberate split; the meta records it.
- `Item`'s `aria-current` is forwarded to the RSD `li`. OrderedList.meta.ts
  documents current-step semantics as web-only with RSD 0.0.55, whose
  native runtime drops this attribute.
- Metadata:
  - `OrderedList.meta.ts`: description, when to use ("short numbered
    instructions: 1. Open Settings, then Security"), and when not to use
    (rendered Markdown → `Prose`, choosing a step → `SteppedList`, rows you
    press → `List`). Its `relatedTo` has `contrast` edges to those three. Its
    example is a three-step list.
  - `List.meta.ts`'s "use Stack with Text" line points to `OrderedList` for
    numbered text.

## Phases

- [x] Phase 1 — PR 1, Text forwards aria props (greenrack, branch
      `feat/text-forwards-aria`):
  - Code: `packages/ui/src/components/Text/Text.tsx` and
    `packages/ui/src/components/Text/Text.meta.ts`.
  - Tests:
    - `packages/ui/src/components/Text/Text.stories.tsx` (new), with a
      play test. A `<Text aria-hidden>`, a `<Text id>` that a sibling's
      `aria-describedby` names, and an `as="p"` case with
      `aria-describedby`. Each attribute is asserted on the rendered
      element.
    - `packages/ui/test/text-native.test.ts` (new), after
      `test/text-link-native.test.ts`. It mocks `react-strict-dom` to
      plain tags (plus mocks for `./styles.css` and `type-presets.css`, as `text-link-native.test.ts` does for its css) and calls `Text`. This proves forwarding into `html.*` only. Native mappings are source-read from `useNativeProps` (`dist/native/index.js:2451`, `:2521`, `:2527`, `:2570`): `aria-hidden`, `aria-label` and `id` are mapped, while `aria-describedby` and `aria-current` are dropped. The validation allowlist at :2418 does not establish forwarding. It asserts that `aria-hidden`,
      `aria-label` and `id` arrive in the element's props on each `as`
      branch, and that an unknown prop does not.
    - `packages/ui/src/components/Text/textTypes.type-test.ts` (new):
      `aria-hidden` accepts a boolean, and `// @ts-expect-error` on
      `aria-hidden="yes"`.
  - Docs:
    - regenerate `packages/cli/registry.json` (`pnpm greenrack:registry`);
    - regenerate the docs (`pnpm greenrack:docs`), plus `AGENTS.md` and
      `CLAUDE.md` with `greengate agents-md` if they change.
  - Changelog: `.changeset/text-forwards-aria.md`, ui `minor`.
  - Merge on green, then `tag-release` **v7.14.0**, pushed with
    `greengate land --tag`. It also ships #260.
- [x] Phase 2 — PR 2, OrderedList (greenrack, branch `feat/ordered-list`,
      from main after Phase 1 merged):
  - Code (new):
    - `packages/ui/src/components/OrderedList/OrderedList.tsx`
    - `packages/ui/src/components/OrderedList/styles.css.ts`
    - `packages/ui/src/components/OrderedList/OrderedList.meta.ts`
  - Token `listMarkerW: 26px` in
    `packages/tokens/src/tokens/sizes.css.ts`,
    `packages/tokens/src/raw.ts` and `packages/tokens/src/keys.ts` (both
    lists), and in `packages/eslint-plugin/src/util/tokens.ts` if it
    lists sizes, as the `fieldErrorReserve` commit `a5a92c2e` did.
  - Exports in `packages/ui/src/index.ts` and
    `packages/ui/src/index.native.ts`.
  - `packages/ui/src/components/List/List.meta.ts` points at the new
    component.
  - Tests: `packages/ui/src/components/OrderedList/OrderedList.stories.tsx`
    (new). Play tests assert that:
    - one `list` holds N `listitem`s;
    - each item's `aria-hidden` marker reads `1.`, `2.`, … (and starts at
      `start`);
    - the accessible text of an item excludes the number;
    - `aria-current="step"` reaches its `li`;
    - a story with items 9 to 11 at `bodyMd` and `bodySm` whose marker
      cells have equal `offsetWidth` (widen `listMarkerW` if not);
    - a story with a 60-character unbroken word at a 390 px window, set by
      `setViewport(390, 844)` in the play test, in a column capped at
      `sizes.pageXs` (the vitest browser project ignores the viewport
      parameter) has no horizontal overflow (`scrollWidth <= clientWidth`), and its wrapped lines start at the content cell's
      left edge (`Range.getClientRects` on the text node).
  - Docs: registry, docs and agents-md regenerated as in Phase 1. A second run leaves `git diff --exit-code` clean on the generated files.
    `greenrack OrderedList` must print it, and `greenrack mockup check`
    must accept `<OrderedList.Root>` in a test artboard.
  - Native test: `packages/ui/test/ordered-list-native.test.ts` (new), mocking react-strict-dom as in Phase 1: with `isNative` true the marker has no `aria-hidden`, with false it has. Assert that the marker's rendered html.div receives one string child, exactly "10.", rather than an array of number and punctuation. Add an OrderedList to examples/native and mount it on a simulator/device, checking that markers render without raw-text errors; native:export alone does not verify mounting.
  - Meta sets `anatomy.required` ["Root","Item"]. A play test asserts the "10." marker's `scrollWidth <= clientWidth` at `bodyMd` and `bodySm`.
  - Changelog: `.changeset/ordered-list.md`, ui and tokens `minor`.
  - Merge on green, then `tag-release` **v7.15.0**.
- [x] Phase 3 — duro-app adopts both (worktree from `origin/main`, branch
      `feat/greenrack-ordered-list`), once `npm view @greenharness/greenrack-ui version` shows 7.15.0:
  - Bump `package.json` (`^7.15.0`) and the lockfile.
  - `app/components/CertInstallSteps/CertInstallSteps.tsx`:
    - `NumberedSteps` becomes a thin wrapper over
      `OrderedList.Root`/`Item`, keeping its `items: string[]` signature
      for its two callers (this file and
      `app/components/UnsupportedBrowser/UnsupportedBrowser.tsx`);
    - its `styles` block and the hand-drawn span go.
  - `app/components/CertWizard/CertWizardSteps.tsx` (`WizardHeader`):
    - the `html.div aria-hidden` wrapper becomes `<Text aria-hidden>`;
    - the visually hidden `html.ol` becomes an `OrderedList.Root` inside
      `VisuallyHidden`, with `aria-current="step"` on the current
      `Item`. That restores `role="list"` there.
  - `app/components/CertInstallSteps/CertInstallSteps.test.tsx`: keeps
    its `[aria-hidden="true"]` "1." assertion, which still holds, and adds
    `role="list"`.
  - Merge on green. duro-app's own deploy flow takes it from there.

## Done when, and rollback

- A visitor to duro-app's certificate page at 390 px sees "1.", "2.", ... aligned, and a screen reader reads each step without its number.
- Roll back (revert the duro-app PR, keep the greenrack releases) if the page shows any new axe violation or any horizontal scroll at 390 px.

## Verification

- Phase 1:
  - the new story fails on the old `Text.tsx` (attribute absent) and passes
    after the change;
  - the native unit test and the type test pass;
  - the Text, Field and Heading story files pass in the vitest storybook
    project;
  - `pnpm typecheck`, `pnpm typecheck:native`, `pnpm lint` (includes
    `check-native-graph`).
- Phase 2:
  - all of the above, plus `pnpm native:export`;
  - `browser-check` on the OrderedList stories in Storybook at 390 px and at
    1280 px, in light and dark: numbers visible, text hangs under text, no
    horizontal scroll, and the accessibility tree shows list → listitem with
    no number in the item names;
  - `greenrack OrderedList` and `greenrack mockup check` as above, asserting exit code 0, the entry on stdout and empty stderr. `greenrack Nope` falls back to a full-text search and exits 0 (the CLI's documented behaviour for an unknown name). `greenrack OrderedList | head -1` prints no EPIPE trace.
- Phase 3:
  - duro-app's typecheck, unit tests and lint;
  - `browser-check` on the certificate page at 390 px on iOS and on
    Android (user-agent emulation exercises the web build only; the native marker is covered by the Phase 2 unit test): numbers visible, wrapping aligned,
    list semantics in the accessibility tree, the wizard's hidden step list
    with `aria-current` on the current step, announced as a list with the
    current step marked.
- Releases: each tag's publish run reads `conclusion: success`, the tag resolves to the merge commit (`git rev-parse vX^{commit}`), and `npm view @greenharness/greenrack-ui@7.14.0 version` (then 7.15.0) prints exactly that version, compared as a string.

## Verification results

Phase 1, input → expected → actual:

- `Text.stories.tsx` on the old `Text.tsx` → fails (attribute absent) → 2 of 2 failed.
- The same stories on the new `Text.tsx` → pass → 3 of 3 passed (`HiddenStepNumber`, `DescribesAControl` on a button, `ForwardsOnEveryElement`).
- Text, Field and Heading story files in the vitest storybook project → pass → 6 files, 59 tests passed.
- `test/text-native.test.ts` → `id` and the ARIA globals forwarded; `style`, `role`, `data-*` and `aria-checked` dropped, on span, p and div; all 11 globals render; the meta names each → 5 of 5 passed.
- `textTypes.type-test.ts` under `pnpm typecheck` → compiles; an unused `@ts-expect-error` probe fails tsc → rc 0, probe failed as expected.
- `aria-checked` added to `ARIA_KEYS` as a probe → the `noAriaChecked` assertion fails typecheck → 1 error in `textTypes.type-test.ts`; file restored.
- `browser-check` at 390 px, light and dark, on tree 303beddc5885 → numbers visible and `aria-hidden`, list of 2 items without numbers, description reaches the control, no horizontal scroll → as expected; render probes clean. The button version of `DescribesAControl` came later and is covered by its play test (`toHaveAccessibleDescription`).
- `pnpm typecheck`, `pnpm typecheck:native`, `pnpm lint` → rc 0 → rc 0 each (lint: 0 errors, 10 warnings, all in files this branch does not touch).
- `pnpm greenrack:registry` and `pnpm greenrack:docs` run twice → `git diff --exit-code` clean → clean.

Phase 2, input → expected → actual (final tree e522cf0cb633 unless named):

- `OrderedList.stories.tsx` play tests → pass → 5 of 5 (`Default`, `StartAndSkips`, `CurrentStep`, `TwoDigitNumbers` at default and 200% text, `LongWordAtPhoneWidth`).
- OrderedList, Text, Field and Heading story files (tree 57447980dfb3) → pass → 7 files, 64 tests passed.
- `test/ordered-list-native.test.ts` → marker announced on native and `aria-hidden` on the web, one string child "10.", Item outside Root throws → 4 of 4; a probe with `{n}.` and `aria-hidden={!isNative}` → fails → 3 of 4 failed; file restored.
- Unit project (tree 57447980dfb3) → pass → 60 files, 1009 tests passed.
- `pnpm typecheck`, `pnpm typecheck:native`, `pnpm lint` → rc 0 → rc 0 each (lint: 0 errors, 10 warnings, none in this branch's files).
- Registry, docs and `greengate agents-md` run twice → second run clean → clean (`CLAUDE.md` gains the OrderedList row and `listMarkerW`).
- Workspace CLI `greenrack OrderedList` → rc 0, entry on stdout, empty stderr → as expected; `| head -1` → no EPIPE trace → empty stderr. `greenrack Nope` → search fallback, rc 0 → as expected.
- `greenrack mockup check` on an artboard with `OrderedList.Root`/`Item` → rc 0 → "speak tokens and name their components"; `OrderedList.Nope` → refused → rc 1, `has no part "Nope" (Item, Root)`.
- `pnpm native:export` → one copy each → iOS 3206 and Android 3203 modules, one react-strict-dom, react, react-native, svg and reanimated.
- iOS simulator (iPhone 17 Pro, iOS 26.5, the installed release build with this tree's exported Hermes bundle swapped in) → OrderedList mounts, no raw-text error, numbers announced → 9., 10., 11. as separate accessibility texts in 26px cells, content at x=54, item text styled, no JS error. The example first crashed on `GENERATED_SVG`, undefined since #146; this branch defines it.
- `browser-check`, 5 stories × 390/1280 × light/dark (tree 57447980dfb3), then the 3 changed stories (this tree) → numbers visible, aligned, text hanging under text, no horizontal scroll, list → listitem without numbers → numbers rgb(229,229,229) on rgb(15,15,15) and rgb(26,26,26) on white; 9./10./11. end edges equal (26px and 23px cells, 52px and 46px at 200%); every wrapped line starts at the content cell (x=62); scroll width equals client width in all 32 loads; no numbers in item names; `aria-current` only on "Install"; render probes clean; no console error on this tree. Evidence: `attestations/e522cf0cb633`.

Phase 3 (duro-app PR #209, merged as 1a5f48c; the record is duro-app's `docs/plans/2026-12-04-text-aria-ordered-list.md`), input → expected → actual:

- `npm view @greenharness/greenrack-ui version` → 7.15.0 → 7.15.0; greenrack-ui, -tokens and -ui-email at `^7.15.0` (ui depends on tokens `^7.15.0`), one tokens copy in the lockfile.
- duro-app typecheck, lint, the cert tests → pass → rc 0; 53 of 53, an item read aloud without its number, `aria-current="step"` in a role=list `ol`, "Step 3 of 4" `aria-hidden`; CI green.
- `browser-check` on the certificate page at 390 px (iPhone Safari steps 1–3, iPhone Chrome guard, Android Chrome) and 1280 px, light and dark → numbers visible, wrapping aligned, list semantics, the hidden step list marking the current step → marker right edges x=91, text and wrapped lines x=95, no horizontal scroll; list → listitem named without numbers; `aria-current` on "Install it"; no console error. Evidence: `attestations/b9e7394cfe45`.
- Before (main) vs after at step 3 → the number column → numbers 11–14 px left-aligned with text at x≈80–83, now a 26 px column with text at x=95; the person approved the preview.

## Implementation review

- Round 1 (tree 2cbc9a94e900): implementation-review, lang:typescript, react, architect and ui-design approve-with-changes; backend approves. Fixes are in 08ffa758.
- Round 2 delta (tree 303beddc5885): lang:typescript approves; implementation-review, react, architect and ui-design approve-with-changes, low only, or the plan edits made in this commit.
- `TextProps` was already unexported on main, so making it private narrows nothing. The pack refresh (e2fd8dfe) is deliberate: the worktree-task Start step requires it.
- deliberate: the `DescribesAControl` story gets no `Stack` wrapper; it is a fixture for the id, not a layout example.
- Round 3 (tree 9821d915ad54, the narrowing to ARIA globals the person chose): lang:typescript and react approve; implementation-review, backend, architect and ui-design approve-with-changes. Fixed in the next commit: the plan's Behaviour, "not forwarded" in place of "type error" (JSX does not check hyphenated names), `aria-label`/`aria-labelledby` prohibited on the web, `id` declared once, all 11 keys and the meta tested, and the `DescribesAControl` story moved from a form field to a button.
- Round 4 (tree c34cf95e79f9): backend, lang:typescript, react and architect approve; implementation-review and ui-design approve-with-changes: `id` had left the registry when it moved to an inherited interface. Fixed in the next commit (`id` back on `TextProps`, `ForwardedProps` a `Pick` of it) with the plan's meta bullets reordered.
- Follow-ups: the registry should list Text's `aria-*` props (ui-design); `Button` takes no `aria-describedby`; the dts build emits `*.type-test.ts` (only `*.typecheck.tsx` is excluded, as for Drawer's).

Phase 2:

- Round 1 (tree 1df2225e5999): all six approve-with-changes. Fixed in 9e1baa05: key cast, bare text skipped, web cell 1.625em (26px token), meta, copy, test ids.
- Delta (tree 57447980dfb3): lang:typescript, react, architect approve; implementation-review, backend, ui-design approve-with-changes. Fixed in 7ed0cf13: native caveat, story `finally`, capped column.
- Final delta (tree e522cf0cb633): backend and ui-design approve; implementation-review approve-with-changes, plan record only, made in this commit.
- deliberate: bare text is dropped without a warning (documented, pinned by `StartAndSkips`); native alignment holds at the default text size only (meta says so).
- deliberate: explicit `role="list"`/`"listitem"` stay for Safari; `gapMap` copies Stack's keys (Stack exports no styles). Seats: sonnet profiles, opus implementation and ui-design.

Phase 3 (duro-app):

- Round 1 (tree ae60a2b300ca): implementation-review, backend, lang:typescript, react and ui-design approve-with-changes, low only; fixed: a read-aloud assertion and wizard-header assertions.
- Delta (tree b9e7394cfe45): backend, lang:typescript, react, ui-design approve; implementation-review approve-with-changes, plan record only.
- deliberate: the tests also pass on the base (the swap keeps behaviour); native drops `aria-current`, and duro-app is web only.

<!-- panel: repos=greenrack,duro-app adds=contract reviewers=architect,backend,lang:typescript,po,react,tui,ui-design,unix,codex body-sha=8360344f7ed5 -->
