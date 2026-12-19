+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# f421's plan and skill say the rule counts only `greenbelay open`

## Question

f421 (greenrack#345) recorded that `mockup serve` takes no `--open`, because greenbelay's `ask-unopened-page` rule counts a session's own `greenbelay open <url>` call, and also `preview register --open`. Two lines still state it narrower. The plan `docs/plans/2026-12-16-mockup-serve-open.md` says the page counts as shown only when a session Bash call is "exactly `greenbelay open <target>`", and the skill text in `packages/cli/src/skill-template.ts` and `packages/cli/skills/greenrack-mockup/SKILL.md` says the rule "counts only that call". The README and the ticket were fixed in the review; these two were left. Should both lines name the `preview register --open` shape as well, so the plan and the skill match what the rule accepts?

## Look at

- `docs/plans/2026-12-16-mockup-serve-open.md`, its Goal (line 12).
- `packages/cli/src/skill-template.ts` (around line 114) and the generated `packages/cli/skills/greenrack-mockup/SKILL.md` (around line 87), which is regenerated from the template.
- `crates/greenbelay-guard/src/page_open.rs`, `opened_keys`, for the accepted shapes.

## Answer looks like

Both lines name the two accepted shapes, the skill is regenerated from its template, and the generated file matches the template in the same commit.

gist: the plan's Goal and the skill's "counts only that call" say less than `opened_keys` accepts; they should name both shapes.

Evidence: f421's implementation review, second run (low severity, left open in the PR #345 final answer).

## Resolution

Yes. The plan's Goal (`docs/plans/2026-12-16-mockup-serve-open.md`), the skill template (`packages/cli/src/skill-template.ts`) and the regenerated `packages/cli/skills/greenrack-mockup/SKILL.md` now name both accepted shapes: a session's own `greenbelay open <url>`, and `greenbelay preview register … --open` whose result reports `opened: true`, each alone or after one `cd … &&`. The shapes match `opened_keys` and `registered_page` in greenbelay's `crates/greenbelay-guard/src/page_open.rs`. The plan is `docs/plans/2026-12-19-mockup-serve-open-wording.md`, reviewed by the panel and by Codex, which caught the `opened: true` condition the first wording lacked.

gist: the plan's Goal and the skill text name both accepted open shapes, with the chaining and `opened: true` limits; the skill is regenerated from its template.
