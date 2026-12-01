+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Render probe in the browser-check report

## Question

f16 adopted four render checks as measured facts in the `browser-check` agent report, advisory: contrast under 4.5:1 (3:1 for large text), text overflowing its box, text under 12px, a broken image. Who owns the agent, and what is the probe?

## Look at

- `~/.claude/agents/browser-check.md` and `~/.claude/skills/browser-check-runner/` (find which repository owns them first).
- f16 Resolution, gap 1.

## Answer looks like

A PR in the owning repository adding one `evaluate_script` probe the agent runs on every check and lists under a `render:` heading, each finding with selector and measured value; a gate-free report. If the owner is not a repository this programme can reach, name it and stop.
