---
status: done
branch: prog/follow-ups/f61-greenrack-color-mode-ssr-flash
repos: [greenrack]
adrs: []
ticket: decisions:follow-ups/f61-greenrack-color-mode-ssr-flash
---

# A system-mode server render paints the page canvas in the OS scheme

## Goal

Under `ColorModeProvider` on `system` the provider's subtree already follows `prefers-color-scheme` in CSS (#249), but the page canvas (`body` background and `color-scheme`, `dist/vars.css`) is keyed on `body:has([data-theme='light'])`. The server renders `data-theme="dark"`, so on a light OS `body` is dark until hydration. Fix: the provider marks itself `data-gr-scheme="system"` while it follows the OS, and `vars.css` gains `@media (prefers-color-scheme: light) { body:has(:where([data-theme='dark'][data-gr-scheme='system'])) {light canvas} }` in the same `reset` layer. No pre-hydration script, no server knowledge of the scheme, no hydration mismatch (the attribute is in the server markup and stays after hydration).

## Non-goals

Native; `high-contrast` under `system` (the OS scheme never selects it); a cookie for the preference (still the `defaultPreference` route for a stored explicit choice).

## Code review

- greenrack: lang:typescript

## Verification

- Story `ServerRender` extended: markup alone carries `data-gr-scheme="system"` under `system`, none when pinned or nested.
- `public-vars.test.ts` checks the generator source holds the media block; the built `dist/vars.css` was probed in a browser (below).
- Browser (static page on built `vars.css`, fresh load, emulated OS): `data-theme=dark data-gr-scheme=system` → light rgb(255,255,255) `light`; dark rgb(15,15,15) `dark`; pinned `data-theme=dark` → rgb(15,15,15) under both. Measured, as expected.
- Story `ThemeOverrides` 7/7; typecheck and lint exit 0. The system rule is written with `:where()` so a nested high-contrast island still wins.

## Phases

- [x] Phase 1 — `ThemeProvider.tsx`, `packages/tokens/scripts/generate-vars-css.mjs`, tests, `.changeset/`
