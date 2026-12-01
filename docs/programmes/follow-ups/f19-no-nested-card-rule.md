+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Advisory rule for a Card inside a Card, and the guide lines

## Question

f16 split composition: a `Card` inside a `Card` becomes an advisory ESLint rule; identical-card pages, an overline above every heading and the hero-metric block become `guide:ui` lines.

## Look at

- `packages/eslint-plugin/src/rules/` and its README, `packages/eslint-plugin/src/rules/index.ts`.
- The `guide:ui` source (`greenrack guide:ui`).
- f16 Resolution, gap 3.

## Answer looks like

A greenrack PR with `greenrack/no-nested-card` (warn in `recommended`, tests for direct and wrapped nesting, none across files) and three short guide lines.
