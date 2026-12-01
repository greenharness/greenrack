+++
type = "research"
mode = "afk"
status = "closed"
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

Checked 2026-12-01 against greenrack 29661ad2 and greenspotter `npm/eslint-config/index.js`.

1. **Checks on the render: adopt, advise.** They live in the `browser-check` agent's report (a fixed `evaluate_script` probe: text under 4.5:1, or 3:1 when large; text wider than its box; text under 12px; a broken image), reported as measured facts and never gated. No `greenrack` CLI verb: it would give the CLI a browser dependency, and the agent already has a browser. Tokens already fix the contrast of token pairs, so the findings that matter are on custom surfaces and artboards. The agent is not in this repository, so f17 names its owner first.
2. **Lint on edit: adopt, advise.** `greenrack hook install` writes a third wiring, `PostToolUse` on `Edit|Write|MultiEdit`, which lints only the edited `.ts`/`.tsx` file with the repository's own ESLint and prints `greenrack/*` findings back in the same turn. It stays silent when the file is clean or ESLint is absent. The commit gate stays the gate. `--check` pins it like the other two. Filed as f18.
3. **Composition: split.** A `Card` inside a `Card` is one file's JSX nesting: an advisory ESLint rule, `greenrack/no-nested-card` (f19). Identical-card pages, an overline above every heading and the hero-metric block are judgements over a whole page: guidance in `guide:ui` (a line each, in f19), not a rule. A repeat detector on `greenrack_mockup_check` artboards is declined until a real artboard misses one. No gate: a false positive in a gate teaches people to waive it.
4. **Stale waivers: decline, nothing to build.** ESLint 9 flat config defaults `reportUnusedDisableDirectives` to `warn`. The root config spreads greenspotter's `base`, which sets it to `error` on `SOURCE_FILES`, so it already gates here. The `react` preset of `@greenharness/greenrack-eslint-config` sets nothing, so a consumer that uses `react` without `base` gets `warn`. That is the consumer's choice of base; no ADR.

Tickets: f17 (render probe), f18 (PostToolUse hook), f19 (nested Card rule and guide lines). No ADR to write.
