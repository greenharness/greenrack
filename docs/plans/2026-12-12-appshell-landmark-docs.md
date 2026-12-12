---
status: active
branch: prog/follow-ups/f153-greenrack-appshell-landmark-docs
repos: [greenrack, decisions]
adrs: []
ticket: decisions:follow-ups/f153-greenrack-appshell-landmark-docs
plan-id: p-01M9NGFQ45Q3SZ8FVS5HGZYQH8
---

# f153: one rail name, one `main` landmark

## Review panel

📄 Full reviews: `docs/plans/2026-12-12-appshell-landmark-docs.reviews.md`

👉 **Decide:** none — approve if "Navigation" names the rail and `AppShell.Main` alone owns `main`.
📍 greenrack, decisions · 2 phases · 2 PRs · next: Phase 1, the failing story. Panel: backend, typescript, react, ui-design, tui, unix (all sonnet); codex: not installed.
**Changed by review:** native Main sets the context; a standalone-PageShell story; grep, typecheck and registry-diff checks.
**Verdicts:** round 1: 5 approve-with-changes, 1 approve; round 2: 5 approve, 1 approve-with-changes (low only); 3 carried; words 310 → 433 (×1.40), each addition fixes a finding; remove 0, merge 0.

## Picture

```
 before                         after
 AppShell.Main  <main>          AppShell.Main  <main>
   PageShell    <main>            PageShell    <div>
 two main landmarks             one main landmark
```

The picture shows a PageShell inside AppShell.Main rendering a nested `main` today, and a `div` after the fix.

## Context

f123 found two things. The SideNav JSDoc offers "Main" as the example name while the AppShell docs and stories name the rail "Navigation"; and a `PageShell` inside `AppShell.Main` renders a second `main` (PageShell always renders `html.main`).

## Decision

- **Rail name: "Navigation".** `AppShell.Rail` names the landmark and the drawer, and its JSDoc already says "Navigation". The SideNav JSDoc stops suggesting "Main" for the rail case (inside a Rail its `aria-label` is a group name); its standalone example stays a section name ("Settings"). The story that gives a Rail "Main" is renamed to "Navigation": its `aria-label` and its `getByRole` name change together.
- **`AppShell.Main` owns the one `main`.** `AppShell.Main` provides a context; `PageShell` inside it renders a `div` instead of `main`. The context means "a Main is an ancestor", so a PageShell in a portal or Drawer under Main also gets a `div`; outside a Main it still renders `main`. Rejected: ruling the nesting out with a throw (PageShell with its width and padding is the page-with-sidenav recipe and is wanted inside Main) and a `PageShell` prop (every consumer would have to know).

## Phases

- **Phase 1.** Story `PageShellInMain` in `AppShell.stories.tsx`: a PageShell inside Main; its play asserts, with `getAllByRole('main')`, exactly one `main`, that it is `AppShell.Main`'s own element, and that the PageShell content is inside it; red on main (2), green after. A story `PageShellStandalone` asserts a PageShell outside an AppShell still renders one `main`. Context `InMainContext` (`createContext(false)`) in `packages/ui/src/shared/` beside `InLandmarkContext`, set in `AppShell.Main` (web and native) and read in `PageShell.tsx` as `useContext(InMainContext) ? html.div : html.main`. JSDoc in AppShell, SideNav and PageShell.meta; registry regenerated (`pnpm greenrack:registry`); patch changeset `appshell-landmark-docs` (says PageShell inside AppShell.Main now renders a `div`).
- **Phase 2.** Resolution in `docs/programmes/follow-ups/f153-greenrack-appshell-landmark-docs.md` (decisions).

## Verification

AppShell and PageShell story files through `greengate slot run`; ui typecheck and lint clean; `build-registry.mjs --check` exits 0 and its diff is read (only JSDoc-derived text changes); `grep 'aria-label="Main"'` on the SideNav and AppShell sources gives no Rail case; the fleet is grepped for `main` selectors around PageShell.

## Non-goals

No change to AppShell's skip link, to PageShell's width or padding, or to the native AppShell beyond providing the same context in its `Main`.

## Code review

- greenrack: backend, lang:typescript, react, ui-design (unix, tui left out: no CLI output)
- decisions: none — markdown only

<!-- panel: repos=greenrack,decisions reviewers=backend,lang:typescript,react,ui-design,tui,unix body-sha=ff695d48623b -->
