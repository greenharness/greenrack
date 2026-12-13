---
'@greenharness/greenrack-ui': patch
---

Development-only warnings (`[greenrack-ui …]`, `[greenrack] ThemeProvider dropped …` and Grid's invalid `columns` error) no longer reach production browser consoles. The check read `process.env?.NODE_ENV` behind a `typeof process` guard, which no bundler replaces, so a browser bundle always took it for development. It is now the plain `process.env.NODE_ENV` that Vite, webpack, esbuild and Metro replace. A page loaded without a bundler, where `process` does not exist, still shows the warnings; to silence them there, set a global `process` with `env.NODE_ENV = "production"` before the library loads.
