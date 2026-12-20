# Full reviews: grh pointer test timeout

## Round 1 (all sonnet-5-5)

- backend, approve-with-changes (38k, 24 s): 1 medium placement of the timeout (accepted); 2 medium verification, grep check and loaded runs (accepted); 3 low "about five times" (accepted); 4 low non-goal on `it.each` (accepted); 5 low no `adds=` needed.
- lang:typescript, approve-with-changes (37k, 21 s): 1 medium grep check (accepted); 2 low no hard count (accepted); 3 low placement (accepted); 4 low tmpdirs never removed (rejected: predates the ticket, a leftover).
- tui, approve-with-changes (36k, 20 s): 1 low drop count (accepted); 2 medium `spawnSync` timeout so a hang names itself (accepted, merged with unix#1); 3 low placement (accepted).
- unix, approve-with-changes (36k, 16 s): 1 medium `timeout: 10_000, killSignal: 'SIGKILL'`, vitest cannot interrupt a sync spawn (accepted); 2 low 15 s pass line (rejected: a second arbitrary budget).

## Round 2 (resumed)

- backend, approve (40k, 10 s): all resolved; 5 low show the worst-case arithmetic (carried into implementation).
- lang:typescript, approve-with-changes (39k, 8 s): all resolved; 5 medium say how 10 s per spawn was sized (carried); 6 low say the spawn timeout is the only real hang guard (carried).
- tui, approve (37k, 8 s): all resolved; 4 low only the first hang is reported cleanly (carried); 5 low assert `error` first for a clear message (carried).
- unix, approve (38k, 10 s): all resolved; no new blocker.

## Codex (final)

- approve-with-changes: 1 medium 10 s per spawn is provisional, measure single spawns (carried); 2 medium four calls can take about 40 s, the 30 s vitest timeout is not a wall-clock ceiling (carried); 3 low assert `result.error` in the helper with context (carried); 4 low name `--run` so the commands end (carried).
