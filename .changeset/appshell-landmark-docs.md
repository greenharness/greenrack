---
'@greenharness/greenrack-ui': patch
---

A `PageShell` inside `AppShell.Main` renders a `div`, so the page has one `main` landmark (`AppShell.Main`'s); outside an AppShell it is still the `main`. The docs name the rail "Navigation": inside a Rail a SideNav needs no name of its own.
