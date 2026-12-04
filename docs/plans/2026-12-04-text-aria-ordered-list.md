---
status: active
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
    - the marker, `<Text as="div" align="end" aria-hidden variant>{`${n}.`}</Text>`
      (a span ignores text-align), in the default text colour with
      `tabular-nums` if `Text` can take it, in a cell with
      `minWidth: sizes.listMarkerW`, `flexShrink: 0` and end-aligned text, so
      "9." and "10." line up. `listMarkerW` is a new size token of 24px,
      wide enough for "10." at `bodyMd`. A spacing token is not borrowed as a
      width (`design-system.a-missing-token-is-added-not-approximated`);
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
    instructions: 1. Open Settings → Security"), and when not to use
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
- [ ] Phase 2 — PR 2, OrderedList (greenrack, branch `feat/ordered-list`,
      from main after Phase 1 merged):
  - Code (new):
    - `packages/ui/src/components/OrderedList/OrderedList.tsx`
    - `packages/ui/src/components/OrderedList/styles.css.ts`
    - `packages/ui/src/components/OrderedList/OrderedList.meta.ts`
  - Token `listMarkerW: 24px` in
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
    - a story with a 60-character unbroken word in a fixed 390 px-wide
      wrapper (the vitest browser project ignores the viewport
      parameter) has no horizontal overflow (`scrollWidth <= clientWidth`), and its wrapped lines start at the content cell's
      left edge (`Range.getClientRects` on the text node).
  - Docs: registry, docs and agents-md regenerated as in Phase 1. A second run leaves `git diff --exit-code` clean on the generated files.
    `greenrack OrderedList` must print it, and `greenrack mockup check`
    must accept `<OrderedList.Root>` in a test artboard.
  - Native test: `packages/ui/test/ordered-list-native.test.ts` (new), mocking react-strict-dom as in Phase 1: with `isNative` true the marker has no `aria-hidden`, with false it has. Assert that the marker's rendered html.div receives one string child, exactly "10.", rather than an array of number and punctuation. Add an OrderedList to examples/native and mount it on a simulator/device, checking that markers render without raw-text errors; native:export alone does not verify mounting.
  - Meta sets `anatomy.required` ["Root","Item"]. A play test asserts the "10." marker's `scrollWidth <= clientWidth` at `bodyMd` and `bodySm`.
  - Changelog: `.changeset/ordered-list.md`, ui and tokens `minor`.
  - Merge on green, then `tag-release` **v7.15.0**.
- [ ] Phase 3 — duro-app adopts both (worktree from `origin/main`, branch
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
  - `greenrack OrderedList` and `greenrack mockup check` as above, asserting exit code 0, the entry on stdout and empty stderr. `greenrack Nope` exits non-zero with its message on stderr. `greenrack OrderedList | head -1` prints no EPIPE trace.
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

## Implementation review

- Round 1 (tree 2cbc9a94e900): implementation-review, lang:typescript, react, architect and ui-design approve-with-changes; backend approves. Fixes are in 08ffa758.
- Round 2 delta (tree 303beddc5885): lang:typescript approves; implementation-review, react, architect and ui-design approve-with-changes, low only, or the plan edits made in this commit.
- `TextProps` was already unexported on main, so making it private narrows nothing. The pack refresh (e2fd8dfe) is deliberate: the worktree-task Start step requires it.
- deliberate: the `DescribesAControl` story gets no `Stack` wrapper; it is a fixture for the id, not a layout example.
- Round 3 (tree 9821d915ad54, the narrowing to ARIA globals the person chose): lang:typescript and react approve; implementation-review, backend, architect and ui-design approve-with-changes. Fixed in the next commit: the plan's Behaviour, "not forwarded" in place of "type error" (JSX does not check hyphenated names), `aria-label`/`aria-labelledby` prohibited on the web, `id` declared once, all 11 keys and the meta tested, and the `DescribesAControl` story moved from a form field to a button.
- Round 4 (tree c34cf95e79f9): backend, lang:typescript, react and architect approve; implementation-review and ui-design approve-with-changes: `id` had left the registry when it moved to an inherited interface. Fixed in the next commit (`id` back on `TextProps`, `ForwardedProps` a `Pick` of it) with the plan's meta bullets reordered.
- Follow-ups: the registry should list Text's `aria-*` props (ui-design); `Button` takes no `aria-describedby`; the dts build emits `*.type-test.ts` (only `*.typecheck.tsx` is excluded, as for Drawer's).

<!-- panel: repos=greenrack,duro-app adds=contract reviewers=architect,backend,lang:typescript,po,react,tui,ui-design,unix,codex body-sha=8360344f7ed5 -->
