+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Clear the `plist` advisory GHSA-rwwr-mcmf-whxp in `examples/native`

## Question

`audit-js` reports GHSA-rwwr-mcmf-whxp (high, `plist` below 5.0.1) for `examples/native`, which locks `plist@3.1.1` in `examples/native/pnpm-lock.yaml`. The advisory predates greenrack#432 (f518), which did not touch the lockfile. No waiver or ticket covers it, and `audit-js` warns that it will block the next `v*` tag. Can the advisory be cleared by an override to `plist` `^5.0.1`, and if the dependent does not accept that major, by a dated waiver?

## Look at

- `pnpm --dir examples/native why plist`, to find which package pulls `plist@3.1.1` in.
- `examples/native/pnpm-lock.yaml` (the `plist@3.1.1` entry) and the root `package.json` `pnpm.overrides` block, if one exists.
- `.amont-audit-waivers`, to see the waiver format and dates the file already uses.

## Answer looks like

`audit-js` no longer reports GHSA-rwwr-mcmf-whxp on `examples/native`. Take the override (`plist` `^5.0.1`) when the dependent builds and its `examples/native` typecheck and bundle export pass. Choose a dated waiver line in `.amont-audit-waivers` only when the dependent rejects major 5, and record why in its reason. The Resolution names the chosen path, the `audit-js` result, and the PR.

## Resolution

gist: `plist` 5 override in `examples/native` clears GHSA-rwwr-mcmf-whxp; no waiver needed.

The override `plist@<5.0.1: ^5.0.1` resolves `plist` 5.2.2 under
`simple-plist` 1.3.1, which loads it with `require`. `pnpm audit` no longer
lists the advisory and `audit-js` counts 7 findings on `examples/native`
(3 high), down from 8 (4 high). Typecheck, export, prebuild and a typed round
trip pass. `audit-js` still warns that a `v*` tag is blocked: the `domutils`
advisories (GHSA-42h4-gpjh-8xhf and GHSA-67qx-9g9r-35qr high) are a separate
matter, on the root and on `examples/native`. PR: this ticket's branch,
`prog/follow-ups/f528-examples-native-plist-advisory`.
