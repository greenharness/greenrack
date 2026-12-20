+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The repository is in rnd mode but its CI posts no greensummit/push-gate status

## Question

greenrack#389 (f451) merged on every check being green, because the repository is in `rnd` mode and its CI has no job that posts the `greensummit/push-gate` status. Does `rnd` mode require that status, and if so, which workflow should post it? If it does not, is the merge-on-green path the intended one?

## Look at

- `.github/workflows/` for any job that posts a `greensummit/push-gate` status or calls the push gate.
- The repository's `rnd` mode setting and the greensummit documentation for that mode.
- Branch protection on `main`, for which checks are required.

## Answer looks like

A recorded answer: either the status is required and a CI job posts it (filed and done as its own change), or `rnd` mode does not require it and the note in the merge-when-green path says so.
