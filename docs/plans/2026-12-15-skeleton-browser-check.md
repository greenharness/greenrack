---
status: approved
branch: prog/follow-ups/f405-skeleton-pulse-and-contrast-in-a-browser
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f405-skeleton-pulse-and-contrast-in-a-browser
---

# Check Skeleton's pulse and contrast in a browser

## Goal

Measure in a real browser whether the Skeleton pulse runs, stops under
`prefers-reduced-motion`, and whether the `bgInset` placeholder holds contrast
against `bgCard` in the light, dark and high-contrast themes. Fix only if a
theme falls short; else record the facts in the ticket's Resolution.

## Phase 1

- Start Storybook, drive the Skeleton story through the `browser-check` agent
  with reduced motion emulated both ways; read animation play state and the
  computed background colours per theme.
- Write the Resolution (measured facts, `status = "closed"`, `gist:`).
