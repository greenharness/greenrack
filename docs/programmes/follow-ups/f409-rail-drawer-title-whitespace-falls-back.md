+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# A whitespace-only `drawerTitle` gives the phone drawer a blank title

## Question

decisions f249 (greenrack#336) gave `AppShell.Rail` an optional `drawerTitle`, and the drawer's title is `drawerTitle || aria-label`. An empty string falls back to `aria-label`, but a whitespace-only one (`" "`) does not: the drawer's visible title and its dialog name are blank. Should a blank `drawerTitle` fall back too, for example by `drawerTitle?.trim() || aria-label`, on web and native?

f249 checked the split only in the Chromium stories. Nobody opened the phone drawer in a real browser to see the title and the landmark name apart.

## Look at

- `Rail` in `packages/ui/src/components/AppShell/AppShell.tsx` and `AppShell.native.tsx`: the `drawerTitle || ariaLabel` line in each.
- The stories `RailDrawerTitleApart` and `RailDrawerTitleEmptyFallsBack` in `AppShell.stories.tsx`.
- The `drawerTitle` entry in `AppShell.meta.ts`.

## Answer looks like

Either a blank `drawerTitle` falls back to `aria-label` on both platforms, with a story that asserts the fallback for `" "` and fails on the old code, or a usage note that a blank `drawerTitle` is the consumer's mistake, with the reason written here. Either way, run one real-browser check (the `browser-check` agent, at 390 px): open the drawer and record the dialog's name and the `nav` landmark's name.
