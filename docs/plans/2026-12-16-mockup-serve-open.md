---
ticket: greenrack:follow-ups/f421-mockup-serve-open
status: approved
---

# `mockup serve` does not open its URL: opening stays the caller's step

## Goal

Decide whether `mockup serve` takes `--open`. greenbelay's `ask-unopened-page`
(`crates/greenbelay-guard/src/page_open.rs`, `opened_keys`) counts a page as
shown only when a session Bash call is `greenbelay open <target>` (alone, or after
one `cd … &&`), or `greenbelay preview register … --open` (the same forms) whose
result reports `opened: true` and a `page`, read from the structured transcript. An opener a child
of `mockup serve` runs is in no such call, so `--open` would not satisfy the rule
and a question would still be refused. The decision: opening stays the caller's
step; record why, and name the exact command in the skill.

## Steps

1. README `mockup serve` section: a bullet "Opening is the caller's step".
2. Skill (`skill-template.ts` and the generated `SKILL.md`): open the printed
   loopback URL with `greenbelay open '<url>'` as its own Bash call, else
   `open` / `xdg-open`; with `--lan`, the loopback URL.
3. Close the ticket with the Resolution.

## Verification

Docs and skill text only; the skill-template drift test and `pnpm -F cli test`.

## Code review

none
