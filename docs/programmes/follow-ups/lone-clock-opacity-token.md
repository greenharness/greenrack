+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# greenrack has no opacity token

## Question

Filed from triage-inbox t12's Resolution (kb-vision PR #111, 2026-12-19). t12
names an opacity token as an upstream greenrack gap: the `--gr-*` tokens carry
colours, spacing, radius, size, border, micro and motion values, but no
opacity scale. Does a palette or overlay surface need one, and if so, which
steps and names should it have?

## Look at

- kb-vision's palette CSS Module on origin/main after PR #111, for the opacity
  values it writes by hand (search it for `opacity`).
- greenrack's token groups (`greenrack spacing`, `greenrack rules`) and the
  naming in `--gr-<group>-<token>`.

## Answer looks like

Either a proposed token group with its steps and the components that would
use it, filed as a greenrack change, or a Resolution that says the raw values
stay out of the token set and why.
