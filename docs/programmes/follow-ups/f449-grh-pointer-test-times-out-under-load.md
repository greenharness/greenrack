+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The grh pointer test in the CLI suite times out under load

## Question

The session that shipped f439 (greenrack#368) saw one `packages/cli/test/extension.test.ts` test in `describe('the grh pointer')` time out at vitest's default 5 s. It took this for load flakiness, since its change touched no install spawn, and did not run it again. The second test of that block ("adds one stderr line to hook install and skill install…") spawns `dist/bin.js` four times in a row with no timeout of its own. Is it a timeout under load that a per-test timeout fixes, as f423 did for the popover test (120 s), or does it fail on `origin/main` alone too?

## Look at

- `packages/cli/test/extension.test.ts`, `describe('the grh pointer')` (around line 446): the four `spawnSync` calls.
- `packages/cli/test/popover.test.ts` and f423's Resolution: the timeout chosen there.
- The root `pnpm test:unit` run, after `packages/cli/test/global-setup.ts` has built `dist/`.

## Answer looks like

Timings for the test run alone and under the full parallel suite, and then either a per-test timeout sized from those timings or the cause it is not a timeout. The root `pnpm test:unit` passes three times in a row.

## Resolution

gist: it was a timeout under load, not a failure: the four-spawn grh pointer test takes about 3 s alone and up to 5.7 s in the loaded full suite, so it now has a 30 s timeout and each spawn a 10 s SIGKILL cap.

Timings on `origin/main` (`edf448b1f`), on a host with a load average near 220. Alone, the test took 2606, 3029 and 2952 ms. In the root `pnpm test:unit` it took 4324 ms, then 5672 ms (timed out at 5000 ms), then 4261 ms. So it fails only from load.

The change, in `packages/cli/test/extension.test.ts`:

- The test has a 30 s timeout (`}, 30_000)`). That is about 10 times its time alone and about 5 times the slowest loaded run. It is the value `doctor.test.ts` uses for its spawning test. f423's 120 s was for a whole build.
- Each `spawnSync` has `timeout: 10_000, killSignal: 'SIGKILL'`, and the helper asserts that `result.error` is undefined, naming the command and the PATH case. vitest cannot interrupt a synchronous spawn, so this cap is the only real guard against a hang.

To check the hang path, the cap was set to 1 ms in a scratch copy. The test then failed with `ETIMEDOUT` on that assertion.

After the change, the root `pnpm test:unit --run` passed three times in a row: 1146 of 1146 each time, with this test at 4898, 4754 and 4956 ms (load average 205 to 304). Plan: `docs/plans/2026-12-19-grh-pointer-test-timeout.md`.
