+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
due = "2026-12-31"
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
