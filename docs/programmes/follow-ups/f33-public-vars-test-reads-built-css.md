+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# The system canvas rule is tested in the built `vars.css`, not only in the generator source

## Question

The f61 fix (greenrack#289, `91c25d15`) is covered by the `ServerRender` story, which checks the `data-gr-scheme="system"` marker in the server markup, and by `public-vars.test.ts`, which checks the generator source. The built `dist/vars.css` was only probed in a browser. The gap is inferred from the f61 Resolution's measurement paragraph; f61 does not file it. Would a test that reads the built `vars.css` and asserts the `prefers-color-scheme: light` canvas rule under `body:has(:where([data-theme='dark'][data-gr-scheme='system']))` catch a generator change that the source test misses?

## Look at

- `public-vars.test.ts` and what it asserts about the generator source.
- The `ServerRender` story's checks on the server markup.
- The f61 Resolution, measurement paragraph (it names `ServerRender` and `public-vars.test.ts`).

## Answer looks like

A test that runs against the built `vars.css` and fails if the system canvas rule is absent or its selector changes, passing on main; or a recorded decision that the source test is enough, with the reason.
