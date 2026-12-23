+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Clear the `domutils` advisories that block a `v*` tag

## Question

On 2026-12-23, `audit-js` began reporting six `domutils` advisories, in both the root workspace and `examples/native`: GHSA-42h4-gpjh-8xhf and GHSA-67qx-9g9r-35qr (high), and GHSA-qx47-vpjg-465w, GHSA-f3vc-4w2g-4762, GHSA-5pwf-qwq7-cwxj and GHSA-pvqx-4ghw-x6gp (moderate). All six cover `domutils` up to 4.0.2. The root also reports GHSA-fchq-xxfc-3c5m (low, `hono` below 4.13.26). The day before, the root audit was clean. `domutils@3.2.2` comes in through `react-native-svg@15.12.1 > css-select@5.2.2`, a devDependency of `@greenharness/greenrack-ui`. `audit-js` says this will block a `v*` tag push. No waiver or ticket covers these advisories; f528 covers only `plist`. Can an override or an upgrade of `css-select` / `react-native-svg` reach a fixed `domutils`, and if not, should they get a dated, reviewed waiver?

## Look at

- `pnpm why domutils` at the root and in `examples/native`, and `pnpm why hono`.
- The fixed `domutils` version named in each advisory. Check whether `css-select` accepts it.
- `.amont-audit-waivers`, for the format and the 90-day limit.

## Answer looks like

`greengate run audit-js` no longer reports these advisories, or reports each one as covered by a waiver with a reason and a date. Choose an override or an upgrade when the native bundle export and the UI tests pass on it, and a waiver only when no published version fixes the advisory. The Resolution names the chosen path and the PR.

## Resolution

gist: overrides to `css-select` 7, `htmlparser2` 12 and `hono` 4.13.26 clear the seven advisories; no waiver needed.

`domutils` is fixed only in 4.1.0, and no `css-select` 5 or 6, nor any
`html-to-text`, accepts `domutils` 4. So `css-select@<7.0.0` goes to 7 (root and
`examples/native`) and `htmlparser2@<11.0.0` to 12 (root: `ui-email` >
`html-to-text` was a second path the ticket did not list). The `hono` floor is
4.13.26. `pnpm audit` is clean at the root and lists only the waived `zod` on
`examples/native`.

Consumers of `@greenharness/greenrack-ui-email` still resolve `domutils` 3.2.2:
the override is this repository's, and `html-to-text` 10.0.1 still asks for
`htmlparser2 ^10`. PR: see the branch's pull request.
