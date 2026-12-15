---
status: active
branch: prog/follow-ups/f403-text-takes-title
repos: [greenrack]
adrs: []
ticket: greenrack:follow-ups/f403-text-takes-title
---

# Text forwards `title`

## Goal

A truncated `Text` can show its full string on hover: `Text` forwards `title` to the rendered span, p or div on the web, as it forwards `id`.

## Phase 1

- `Text.tsx`: `title?: string` on `TextProps`, added to the forwarded keys.
- `Text.meta.ts`: usage note: pair `title` with `truncate`; a title is a pointer-only hint, so keep the full text reachable otherwise (not for essential content).
- Story `ForwardsTitle` asserting the rendered element carries it on span, p and div.
- Minor changeset (a new prop).
- Verify: tsc clean; `vitest --project=storybook --run Text` 19 passed; registry regenerated.

## Code review

none: one forwarded attribute.

## Browser check

none: the story asserts the DOM attribute in a real browser.
