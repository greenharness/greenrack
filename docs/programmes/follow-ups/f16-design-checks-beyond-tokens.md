+++
type = "research"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Which design checks greenrack adds beyond token compliance

## Question

Greenrack's checks answer one question: did the code use the design system? `@greenharness/greenrack-eslint-plugin` refuses raw elements, raw design values, raw layers and raw breakpoints at commit and in CI, and `greenrack_mockup_check` refuses an artboard with a raw value or an unnamed control. Nothing checks whether the result is good: a screen can be token-perfect and still fail on contrast, overflow or composition.

[impeccable](https://github.com/pbakaus/impeccable) (read at d0a9235, 2026-12-01) runs a deterministic detector after every agent edit, on source and on the rendered page. Compared with greenrack, it leaves four gaps. Which ones does greenrack adopt, and where does each live?

1. **Checks on the render.** Contrast below 4.5:1 (3:1 for large text), text that overflows its box, tiny text, gray text on a coloured surface, a broken image. These are invisible to lint. Do they run in the `browser-check` agent's report, in a `greenrack` CLI verb against a URL, or both?
2. **Lint on edit, not only at commit.** A Claude Code `PostToolUse` hook that runs ESLint on the file an agent just edited, so a `greenrack/*` finding comes back in the same turn and not at the commit gate. Does `greenrack hook install` generate it beside the SessionStart and UserPromptSubmit hooks?
3. **Composition that legal parts can still get wrong.** A page of identical `Card`s with an icon, heading and text as its whole structure; a `Card` inside a `Card`; an `overline` heading above every section heading; a big-number hero metric block. Each is built from valid components. Can an ESLint rule over the composed JSX catch any of them, does it belong in the render check (1), or is it guidance only (`guide:ui`)?
4. **Stale waivers.** An `eslint-disable greenrack/…` comment that no longer matches a finding hides the next real one. ESLint 9 flat config defaults `linterOptions.reportUnusedDisableDirectives` to `warn`. Check whether the root `eslint.config.js` and the `react` preset of `@greenharness/greenrack-eslint-config` keep that default, and whether it should gate (`error`).

Out of this question: impeccable's taste rules (overused fonts, purple-blue palettes, gradient text). In a greenrack repository the tokens already decide fonts and palette. impeccable's own detector stays an option for surfaces without greenrack (static pages, artifacts); deciding that belongs to another repository.

## Look at

- `packages/eslint-plugin/src/rules/` and its README: what the rules see (one file's AST, no rendering).
- `packages/cli/src/hook-script.ts` and `packages/cli/src/commands/hook.ts`: the hooks `hook install` writes today, and how `--check` pins them.
- `packages/cli/src/commands/mcp.ts` (`greenrack_mockup_check`): the existing mockup check, a possible home for composition rules on artboards.
- `~/.claude/agents/browser-check.md`: what the render check reports today.
- impeccable at d0a9235: `crates/detect/src/` (its rule list: `npx impeccable detect --list-rules`), `skill/reference/craft-floor.md` (the Verify and Refuse lists), the README section "Three ways to run the detector" (hook, CLI and CI, `--report-unused-ignores`).

## Answer looks like

One line per gap (1–4): adopt or decline, where it lives (package, hook, agent or guide), and its severity (gate or advise). Each adoption is filed as a `task` ticket in this map with its own `## Look at` and `## Answer looks like`. A rule that needs a lasting fleet decision is named as an ADR to write, not decided here.

## Resolution
