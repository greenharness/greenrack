+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# `mockup serve` prints its URL but does not open it

## Question

`greenrack mockup serve <dir>` prints the canvas URL and stops there; the greenrack-mockup skill then tells the agent to open that URL with "the harness's page opener, else `open` / `xdg-open`" as a second step. Where greenbelay is installed, its `ask-unopened-page` rule denies an `AskUserQuestion` naming a localhost page that no `greenbelay open` showed, so an opener that `mockup serve` spawned on its own would not count and the question would still be refused. Should `mockup serve` take `--open`, handing the printed URL to `greenbelay open` when it is on `PATH` and to the platform opener otherwise, so one command serves the canvas and shows it to the person?

## Look at

- `packages/cli/src/commands/mockup.ts` (the `serve` path) and `packages/cli/test/mockup-serve.test.ts`.
- `packages/cli/README.md`, the `mockup serve` section, and the skill text in `packages/cli/skills/greenrack-mockup/SKILL.md` and `packages/cli/src/skill-template.ts` (the "Open the printed URL" step).
- greenbelay's `docs/configuration.md` ("Showing a page: `greenbelay open`", `greenbelay.opener`) and the `ask-unopened-page` row in `docs/rules.md`: whether the rule sees a `greenbelay open` that a child of `mockup serve` runs, or only one in the session's own Bash calls.
- With `--lan`, which URL is opened: the loopback one, as the person's own machine needs.

## Answer looks like

`mockup serve --open` opens the loopback URL through `greenbelay open` when present (platform opener otherwise), the skill uses it in place of the separate open step, a test covers the opener choice without launching a browser, and a session that asks about the served canvas right after it is not refused by `ask-unopened-page`. Or a recorded decision that opening stays the caller's step, with the reason in the README, when the rule cannot see an open made by a child process.

## Resolution

gist: `mockup serve` takes no `--open`: greenbelay's `ask-unopened-page` counts only a session Bash call that is a `greenbelay open <url>` (or `preview register --open`) call of its own, so an opener a child process runs would not satisfy it; the README and the skill say to open the loopback URL in a separate `greenbelay open` call.

Evidence: `crates/greenbelay-guard/src/page_open.rs` `opened_keys` reads structured `tool_use` Bash commands and accepts only the lone `greenbelay open <target>` and `preview register --open` shapes (or after one `cd … &&`); `ask_unopened_page` reads the transcript, never process trees.
