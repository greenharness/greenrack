+++
type = "task"
mode = "afk"
status = "closed"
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

## Resolution

gist: yes, a test on the built `vars.css` catches what the source test misses; added.

`packages/ui/test/vars-css-built.test.ts` reads `packages/tokens/dist/vars.css` and asserts the `prefers-color-scheme: light` block for `body:has(:where([data-theme='dark'][data-gr-scheme='system']))` (background, colour, `color-scheme: light`), after the light-theme rule. It passes on main and fails when the built selector changes (with `npx vitest --project=unit --run packages/ui/test/vars-css-built.test.ts`: 1 passed; after `sed` changed `data-gr-scheme='system'` to `'sys'` in the built file: `no light-scheme rule for body:has(:where([data-theme='dark'][data-gr-scheme='system']))`). The unit job runs without a tokens build, so the test skips when the file is absent; the CI `validate` job runs it after "Build libraries" with `REQUIRE_BUILT_VARS=1`, where absence fails.
