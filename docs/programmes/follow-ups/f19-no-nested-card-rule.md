+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Advisory rule for a Card inside a Card, and the guide lines

## Question

f16 split composition: a `Card` inside a `Card` becomes an advisory ESLint rule; identical-card pages, an overline above every heading and the hero-metric block become `guide:ui` lines. Wording for the guide lines is adapted, in our own words, from impeccable's craft floor (github.com/pbakaus/impeccable at `bdcf4f1`, Apache-2.0, `skill/reference/craft-floor.md`, its Refuse list).

## Look at

- `packages/eslint-plugin/src/rules/` and its README, `packages/eslint-plugin/src/rules/index.ts`, `packages/eslint-config/test/presets.test.ts`.
- The `ui` skill source, `packages/cli/skills/ui/` (`SKILL.md` has a Detection/Fix table; `NOTICE.md` records forks), and `greenrack guide:ui`.
- `packages/cli/registry.json` embeds the skill files, and `.claude/skills/ui` is a repository copy: both are regenerated.
- f16 Resolution, gap 3.

## Answer looks like

A greenrack PR, advisory only (a warning, never a gate), with:

- **The rule** `greenrack/no-nested-card`: warn in `recommended`, nothing across files. It identifies `Card` by its import from `@greenharness/greenrack-ui`. Tests: direct nesting, wrapped nesting (a Stack between), an aliased import, a `.map` callback, a same-named `Card` from another package (no warning), a clean fixture. Its message names the problem, the fix and the guide, for example `Card inside Card. Flatten one level or use Stack. See guide:ui/composition`. Before release, run the rule through one consumer's lint script and confirm a warning does not fail it (`--max-warnings`).
- **`packages/cli/skills/ui/composition.md`** (new, about 40 lines), with a one-line pointer from `SKILL.md`, reachable as `guide:ui/composition` (a test asserts it resolves). Two labelled tiers: defaults (the brief can earn them; unchosen, rewrite the element) and bans. Every line names its replacement in greenrack terms. The line a rule enforces ends with its rule name in brackets. Lines stay within 80 columns; tier labels are words. It says in its first lines that it is advisory, and one line says what it is not: mechanics, not direction, because tokens already decide direction. First lines: a Card inside a Card, a page whose whole structure is identical icon/heading/text Cards, an overline above every section heading, the big-number hero block, a modal where neither interruption nor protected focus is needed, a one-sided accent bar on a rounded box, gradient text, glyphs standing in for icons. Before merge, check that no line contradicts a decision under ADR-0081 (`ui.design-system`, `ui.measures`); where one would, the decision wins.
- **`NOTICE.md`** gets an impeccable entry: source, commit, Apache-2.0, "wording rewritten". A sentence kept near-verbatim adds the Apache licence text beside it and says what changed.
- A minor changeset.

After it merges, file the 14-day measure as a dated task ticket here, with an owner: sample 20 `greenrack/no-nested-card` warnings from the lint runs of the named consumer repositories (say so if greenrack is the only one) and count `eslint-disable greenrack/no-nested-card` comments. If more than 20% of the sample is a false positive, or waivers outnumber fixes, set the rule to `off` and keep the guide. Make f18 blocked on that ticket.

## Resolution

gist: `greenrack/no-nested-card` (warn in `recommended`) and `guide:ui/composition` shipped.

The rule reports a `Card` imported from `@greenharness/greenrack-ui` that sits inside another, through any wrapper, under any local name. The `ui` skill gains `composition.md` (defaults and bans, each with its replacement, advisory), credited in `NOTICE.md`. `lookupGuide` accepts `guide:ui/composition` without `.md`. The 14-day sample measure is filed as its own ticket after the merge.
