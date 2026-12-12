---
'@greenharness/greenrack-ui': patch
'@greenharness/greenrack-tokens': patch
---

A server-rendered page under `ColorModeProvider` on `system` no longer paints the dark page canvas first on a light OS. The provider marks itself `data-gr-scheme="system"` while it follows the OS, and `vars.css` paints the light `body` background, text and `color-scheme` under `@media (prefers-color-scheme: light)` for it, so the first frame is light with no script and no hydration mismatch. Pinned providers are unchanged.
