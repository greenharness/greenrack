# Full reviews (reference)

- backend: round 1 approve-with-changes (58k, 71 s), 3 medium accepted; round 2 approve.
- lang:typescript: round 1 approve-with-changes (62k, 50 s); `strictDepBuilds` rejected (it would fail installs on any unrelated new build script), 2 low accepted; round 2 approve.
- platform: round 1 approve-with-changes (57k, 78 s), 3 accepted; round 2 approve.
- tui: round 1 approve-with-changes (53k, 38 s), 2 accepted; round 2 approve.
- unix: round 1 approve-with-changes (58k, 90 s), 4 accepted; round 2 approve.
- codex: approve-with-changes, 1 medium carried into implementation: a cached CI install may not print "Skipping Skia download", so the PR check accepts cached reuse when the step has the variable, no release download happens and the export passes.
