+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: the render probe already shipped, in skills `ea2a23b`.

Checked 2026-12-10. The `browser-check` agent and `browser-check-runner` live in the skills repository (`parts/workflow`), not in a path outside the fleet. `browser-check-runner/render-probe.js` collects four kinds of finding (contrast with its required ratio, text overflowing its box, text under the tiny-text size, a broken image) and the agent reports them under a `render:` heading as advisory facts, each with selector and measured value, never a verdict. This matches f16's four checks; nothing is left to build.
