# Full reviews: Vitest ssr dir inside TMPDIR

Round 1 (sonnet), all approve-with-changes, findings applied:

- backend (36.7k, 74 s): observe dirs during the storybook run; name the vitest pid for SIGKILL; check Ctrl-C; keep the win32 skip and `/tmp` fallback.
- lang:typescript (33.3k, 76 s): test the exit listener and the guard; interrupted storybook run.
- tui (22.7k, 39 s): setup failure needs a next step; removal failure must say why the run exits 1.
- unix (31.4k, 56 s): exit event depends on vitest's signal listeners; keep 130 and 143.

Round 2 (sonnet), all approve-with-changes, carried into implementation:

- backend (25.7k, 31 s): scratch TMPDIR must be under `/tmp`; storybook check requires `c<host>.<pid>` to exist.
- lang:typescript (28.1k, 40 s): unit case: exit code 130 survives a failed teardown.
- tui (18.0k, 14 s) and unix (14.2k, 11 s): the removal message claims exit 1 only when it sets it.

Codex (approve-with-changes), carried into implementation:

- the guard test must load two distinct module instances (query strings), assert one added exit listener, TMPDIR unchanged and a marker kept.
