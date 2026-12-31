+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
due = "2026-12-26"
+++

# Sample the no-nested-card warnings fourteen days after release

## Question

`greenrack/no-nested-card` (warn in `recommended`) shipped with f19. Fourteen days after the release that carries it, is the warning worth keeping, and are there enough real warnings to justify the f18 edit hook? The agent judges, on request.

## Look at

- The release date: the changeset `no-nested-card-rule` in the first greenrack release that publishes it. The due date above is a placeholder: count fourteen days from that release and move `due` to match.
- Consumer repositories sampled: greenrack itself, kb-vision, ticket-vision, social-planner, duro-app, website-builder and application-landscape. Run each one's lint with the new plugin version and keep the lines naming `greenrack/no-nested-card`. A consumer that has not upgraded yet is listed as not sampled.
- `eslint-disable` comments naming the rule: `git grep -n "greenrack/no-nested-card"` in each.

## Answer looks like

A count and a verdict, in the Resolution:

- Sample up to 20 warnings, spread across the consumers. For each, read the code and mark it a real nest or a false positive. More than 20% false positives, or more waivers than fixes: set the rule to `off` in `recommended`, keep `composition.md`, and say why.
- Known gaps from the f19 review to look for in the sample: a Card inside a portal reached through a namespace import (`UI.Dialog.Portal`) reported as nested; a Card in a render prop or `header=` prop; a Card in a local component that shadows the name. Each one found is a ticket, or a test added to the rule.
- Also add the tests the reviewers named: `Drawer.Portal`, `Select.Popup`, `Combobox.Popup`, a mismatched `Dialog.Popup` still reported, and a Card nested inside a Card inside a portal.
- Few real warnings in the sample (under 5 across all consumers): say so, and close f18 without building the hook. Otherwise f18 goes ahead.

## Resolution

gist: keep `greenrack/no-nested-card` at `warn`; one real warning across seven repositories, so f18's edit hook is not worth building.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f23-nested-card-rule-14-day-sample.md.

**Release.** The rule first shipped in v7.16.0, published 2026-12-12; fourteen days is 2026-12-26. Measured 2026-12-31.

**How it was sampled.** No consumer had upgraded: kb-vision locks plugin 7.15.0 and the other five 7.12.0, so none ran the rule in its own lint. In their place, each `origin/main` was linted from a scratch directory with plugin 7.22.0, this rule only, inline disables ignored; a second run with the fixed rule gave the same result. This measures the code, not how people react to the warning.

| Repository            | `origin/main` | Files linted | Parse errors | Files using greenrack `Card` | Warnings |
| --------------------- | ------------- | ------------ | ------------ | ---------------------------- | -------- |
| greenrack             | 10238726e     | 808          | 0            | 5                            | 0        |
| kb-vision             | 995231a       | 216          | 0            | 4                            | 0        |
| ticket-vision         | 8321905       | 127          | 0            | 7                            | 0        |
| social-planner        | c1f5071       | 224          | 0            | 11                           | 1        |
| duro-app              | 68bb7c0f      | 551          | 0            | 4                            | 0        |
| website-builder       | dc6bcee       | 720          | 0            | 6                            | 0        |
| application-landscape | 83abfc8f      | 825          | 0            | 0                            | 0        |

**Count and verdict.** One warning, social-planner `app/components/editorial/PeriodsGates.tsx:175`: a real nest (a filled compact `Card` per gate inside the "Gates" `Card`). False positives 0 of 1. No `eslint-disable` names the rule in any of the seven (greenrack's matches are docs, tests and the config), which says little while nobody has been shown the warning. The rule stays `warn` in `recommended`.

**f18.** Under 5 real warnings across all consumers, so f18 is to be closed without building the hook.

**Known gaps from the f19 review.** None appeared in the sample.

- A portal reached through a namespace import (`UI.Dialog.Portal`) was reported as nested, reproduced on a probe file. Fixed, with a test that fails on the old rule.
- A `Card` in a `header=` prop or a render prop is reported; both are real nests, now tested.
- A local `Card` shadowing the import: not seen; no scope analysis added.
- An aliased portal owner (`Dialog as Modal`) still warns; the rule's comment now says so.

**Tests added.** `Drawer.Portal`, `Select.Popup`, `Combobox.Popup`, mismatched `Dialog.Popup` and `UI.Dialog.Popup`, a foreign namespace, a `Card` in a `Card` inside a portal.
