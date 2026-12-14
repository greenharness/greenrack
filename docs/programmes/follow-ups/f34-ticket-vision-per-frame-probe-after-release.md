+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack", "ticket-vision"]
+++

# The per-frame probe of ticket-vision#37 is run on a greenrack release that carries the f61 fix

## Question

f61's "Answer looks like" was "Under a light OS with no stored preference, the first painted frame of a server-rendered greenrack app is light (checked with a per-frame probe in a browser, as in ticket-vision#37), with no hydration warning". The f61 session checked computed styles on static pages in Chromium and did not run the per-frame probe; its Fog notes that apps get the fix at the next greenrack-ui/tokens release. Does the first painted frame of ticket-vision, on a greenrack-ui/tokens release that carries greenrack#289 (`91c25d15`), read light under a light OS with no hydration warning?

## Look at

- The f61 Resolution, "Fog" paragraph, and ticket-vision#37's probe method.
- The first greenrack-ui/tokens release that includes `91c25d15` (its changeset), and ticket-vision's dependency on it.
- The body background sampled from about 22 ms after navigation, as the f61 Question measured it at 03538d6.

## Answer looks like

Per-frame body background samples in ticket-vision on the released greenrack under a light OS, first frame light and no hydration warning in the console; or a note that the release is not yet out, with the release it waits for.

## Resolution

gist: on greenrack-ui/tokens 7.20.0 ticket-vision's first sampled frame is light under a light OS with no stored preference, and the console has no hydration warning.

- The fix (`91c25d15`, greenrack#289) is in the first release after it: `v7.16.0` and every later tag contain it. ticket-vision was not on it: `package.json` and the lockfile pin 7.13.1 (`^7.13.1`).
- Probe: a scratch worktree of ticket-vision `origin/main` with both packages raised to `^7.20.0`, `react-router build`, `react-router-serve` on port 3457 (nothing committed in ticket-vision). Playwright chromium, fresh context (no localStorage, no cookies), `addInitScript` starting a `requestAnimationFrame` loop that samples `getComputedStyle` on body and html each frame for about 1.2 s.
- Light OS: 59 frames, body `rgb(255, 255, 255)` in every one; html has no class, only `lang=en`. No dark frame. Dark OS control: 28 frames, body `rgb(15, 15, 15)` throughout.
- Console, both runs: no messages, nothing containing "hydrat" or "did not match".
- Limits: the sampler runs only once a document exists, so the first sample (261 ms after navigation start, headless, cold server) is an upper bound on the first paint, not the 22 ms of f61's Question. The pre-fix 7.13.1 was not run as a contrast. A 1.2 s window.
- ticket-vision still needs its own dependency bump to 7.20.0 (or later) for production to carry the fix; that is that repository's routine update.
