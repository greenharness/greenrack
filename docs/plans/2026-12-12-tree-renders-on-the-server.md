---
status: active
branch: prog/follow-ups/f86-greenrack-tree-ssr-crash
repos: [greenrack, kb-vision]
adrs: []
ticket: decisions:follow-ups/f86-greenrack-tree-ssr-crash
plan-id: p-01M9MCT25MTS53K3BBS68DXAB6
---

# A greenrack Tree renders on the server

## Review panel

👉 **Decide:** none — approve if passing the client snapshot as the server snapshot keeps hydration identical.
📍 greenrack, kb-vision · 2 phases · 2 releases · 1 step for you · next: Phase 1. Panel: backend, lang:typescript, react, ui-design, unix, tui (sonnet-5-5), codex (gpt).
**Changed by review:** Phase 2 runs to the deployed image (codex, high); no-selection and windowed SSR cases; kb-vision checks.
**Verdicts:** 3 approve, 3 approve-with-changes; 10 carried; words 454 → 735 (×1.58, the codex high edit); remove 0, merge 0.
📄 Full reviews: [2026-12-12-tree-renders-on-the-server.reviews.md](2026-12-12-tree-renders-on-the-server.reviews.md)

## Picture

none: one hook argument and a dependency bump, with no flow or structure to draw.

## Goal

`Tree` throws under `renderToString` / `renderToPipeableStream`: `useTreeRowFocus` and `useTreePendingFocus` in `packages/ui/src/components/Tree/TreeFocusStore.ts` call `useSyncExternalStore` with no third argument, and React's server renderer raises "Missing getServerSnapshot, which is required for server-rendered content". kb-vision renders a docs `Tree` in its rail, so every `/docs` route answers 500.

Fix: pass the client snapshot as the server snapshot too, as `ActionBarProvider`, `ToastProvider` and `DragDrop` already do. The store is created per `Tree.Root` instance from the same `selectedValue` on the server and on the client (`useState(() => createTreeFocusStore(selectedValue))`), with the ring off and no pending request, so the server snapshot equals the client's first (hydration) render: the selected row is the tab stop (`tabIndex=0`), every other row `-1`, no ring, no pending focus. Returning `'none'` for every row on the server (the ticket's wording "no focused row") would instead change the selected row's `tabIndex` at hydration and is a mismatch; the ring is already off, which is what "no focused row" means.

## Non-goals

Native (`TreeRow.native.tsx` has no server render). Any other component's server render. Production `/docs` behind kb-vision's login is checked after deploy only if a signed-in session is reachable by the agent; otherwise it is named as fog.

## Code review

- greenrack: lang:typescript, react (backend, unix, tui left out: no server or CLI code; ui-design left out: no visual change)
- kb-vision: none — a dependency range and lockfile bump, no source change

## Verification

- New story `ServerRender` in `Tree.stories.tsx` (the pattern of `Toolbar.stories.tsx`), three cases: a selected item (markup has that row `tabindex="0"`, the others `-1`), no selection (every row `-1`; the layout effect sets the tab stop after hydration), and more rows than `virtualizeThreshold` (the windowed path). In each, `renderToString` returns markup and `hydrateRoot` collects no recoverable error and no console error, asserted on the joined messages so a failure prints React's text; then ArrowDown moves the tab stop (rows found by role `treeitem` and name). Red first: run on the unfixed store, its thrown "Missing getServerSnapshot" recorded.
- `pnpm typecheck`, `pnpm lint` exit 0, and `pnpm test` (storybook) passes the existing Tree stories unchanged beside `ServerRender`.
- After the release: kb-vision on the new release, dev server with a scratch `KB_DB_PATH` holding one `kb_docs` row with a `route`; `/docs/<route>` returns 200 with the Tree in the rail (`curl -s -o /dev/null -w '%{http_code}\n'`; any other code or a curl failure fails; browser-check for the rendered Tree); kb-vision `pnpm typecheck`, `pnpm lint`, `pnpm test` pass, and `/` returns 200 (the range moves from ^7.11.0).

## Observed (Phase 1)

- Red, unfixed store: `ServerRender` fails with "Missing getServerSnapshot, which is required for server-rendered content" at `TreeFocusStore.ts:68` (10 of 11 Tree stories pass).
- Fixed: 11 of 11 Tree stories pass, `ServerRender` included (selected, none, windowed; no recoverable or console error, ArrowDown moves the tab stop).
- `pnpm typecheck` exit 0, `pnpm lint` exit 0.
- The branch also carries `chore(adr): refresh the fleet pack` (`.adr/packs/decisions.pack`, `docs/adr/HEADS.md`), which worktree-task's Start requires before the plan commit.

## Implementation review

- implementation-review: approve-with-changes; verification recorded above, windowed markup asserted under 41 rows; pack refresh named; candidate (mutated host parameter) fine.
- lang:typescript: approve-with-changes; host lookup throws a named error, no-op callback dropped, console patch restored on a throwing hydrate, ReactNode imported.
- react: approve-with-changes; tab stops counted by role, hydration errors asserted right after hydration; `data-ssr-host` lookup kept, `deliberate: html.div host markers, the story's own scaffolding`.
- Delta round (tree 8eb235be): implementation-review, lang:typescript and react approve. Kept as `deliberate`: the windowed bound has no lower limit (the case's `findByRole('treeitem', {name: 'Big'})` and one-tab-stop check fail on an empty render); `41` is the fixture's row count.

## Phases

- [ ] Phase 1 — greenrack: `packages/ui/src/components/Tree/TreeFocusStore.ts` server snapshots (one getter as both snapshot arguments), a `ServerRender` story in `packages/ui/src/components/Tree/Tree.stories.tsx`; PR merged; then the next patch tag after the latest `v*` (7.15.1 unless main moved) (`tag-release`), every publish job green, `npm view @greenharness/greenrack-ui version` reads it.
- [ ] Phase 2 — kb-vision: `package.json` and `pnpm-lock.yaml`, `@greenharness/greenrack-ui` and its eslint packages to the new release; `/docs/<page>` 200 on a dev server; PR merged. Publish the next available kb-vision patch tag containing that merge through `greengate land --tag <name>`; verify the Forgejo Release and Update Helm Chart workflows succeed. Follow the existing deployment promotion, including any required homelab image/chart pin, and verify the running image matches this release and the rollout is ready before handing off the signed-in production check. Record the release, promotion and running image in the kb-vision pointer plan; keep Phase 2 open if deployment remains pending.

### 🧑 Your steps

- [ ] `open https://kb.daddyshome.fr/docs` — signed in, a pass is a page with the Tree in the rail, not a 500; because production `/docs` is behind the login the agent does not hold.

<!-- panel: repos=greenrack,kb-vision reviewers=backend,lang:typescript,react,ui-design,unix,tui body-sha=3d1eae853478 -->
