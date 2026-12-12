---
status: active
branch: prog/follow-ups/f153-greenrack-appshell-landmark-docs
repos: [greenrack, decisions]
adrs: []
ticket: decisions:follow-ups/f153-greenrack-appshell-landmark-docs
---

# f153: one rail name, one `main` landmark

## Context

f123 found two things. The SideNav JSDoc offers "Main" as the example name while the AppShell docs and stories name the rail "Navigation"; and a `PageShell` inside `AppShell.Main` renders a second `main` (PageShell always renders `html.main`).

## Decision

- **Rail name: "Navigation".** `AppShell.Rail` names the landmark and the drawer, and its JSDoc already says "Navigation". The SideNav JSDoc stops suggesting "Main" for the rail case (inside a Rail its `aria-label` is a group name); its standalone example stays a section name ("Settings"). The story that gives a Rail "Main" is renamed to "Navigation".
- **`AppShell.Main` owns the one `main`.** `AppShell.Main` provides a context; `PageShell` inside it renders a `div` instead of `main`. Outside an AppShell it still renders `main`. Rejected: ruling the nesting out with a throw (PageShell with its width and padding is the page-with-sidenav recipe and is wanted inside Main) and a `PageShell` prop (every consumer would have to know).

## Phases

- **Phase 1.** Story `PageShellInMain` in `AppShell.stories.tsx`: a PageShell inside Main; its play asserts exactly one `main`; red on main (2), green after. Context in `AppShell/MainContext.ts`, set in `AppShell.Main`, read in `PageShell.tsx`. JSDoc in AppShell, SideNav and PageShell.meta; registry regenerated (`pnpm greenrack:registry`); patch changeset `appshell-landmark-docs`.
- **Phase 2.** Resolution in `docs/programmes/follow-ups/f153-greenrack-appshell-landmark-docs.md` (decisions).

## Verification

AppShell story file through `greengate slot run`; `build-registry.mjs --check` exits 0.
