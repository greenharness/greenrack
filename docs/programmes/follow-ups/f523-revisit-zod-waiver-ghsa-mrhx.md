+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
due = "2027-03-20"
+++

# Revisit the zod waiver GHSA-mrhx-c7xc-m3w5 before 2027-03-20

## Question

f517 (greenrack#428) added the audit waiver `GHSA-mrhx-c7xc-m3w5 2027-03-20` in `.amont-audit-waivers`, because `@expo/cli` 55.0.37, which `examples/native` uses, requires `zod` `^3.25.76` and no `overrides` entry can move it to zod 4.6.6 or later. The waiver is void after 2027-03-20. Does `examples/native` still depend on that zod 3 line then, and if so, is the waiver re-dated or the example moved to an SDK whose `@expo/cli` accepts zod 4?

## Look at

- `.amont-audit-waivers`, the `GHSA-mrhx-c7xc-m3w5` line and its comment.
- `npm view @expo/cli dependencies.zod` for the newest Expo SDK's `@expo/cli`, and `examples/native/package.json` for the pinned SDK.

## Answer looks like

Either the waiver is re-dated (no more than 90 days ahead of the day it is changed) with `amont run audit-js` exit 0, or `examples/native` is on an SDK whose `@expo/cli` accepts zod 4 and the waiver line is removed. The Resolution records which, with the `audit-js` summary line. The plan's Outcome names this ticket's id.
