+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Clear the audit advisories that block a v tag

## Question

f524 (greenrack#463) removed the eight expiring waivers, but a release-mode `audit-js` run (a `v*` ref on the hook's stdin, nothing pushed) still exits 1 on 39 advisory ids, none of which ever had a waiver. They are in `ws`, `js-yaml`, `glob` and `minimatch` 11 in both lockfiles (the root workspace and `examples/native`), and in `node-forge` 1.4.4 in `examples/native`. Every one f524 read in the `pnpm audit` output has a patched version. Can each be cleared by an upgrade or an override that the lockfile carries, so a `v*` tag passes `audit-js`?

## Look at

- The full id list in the Outcome section of `docs/plans/2026-12-31-drop-lapsed-audit-waivers.md`.
- `pnpm audit --json` at the root and `pnpm audit --ignore-workspace --json` in `examples/native`, for each advisory's path and patched version.
- `pnpm.overrides` in the root `package.json` and in `examples/native/package.json`; a major bump through an override (for example `glob` or `minimatch`) needs its dependants' tests and `pnpm typecheck:native` run.
- The release-mode run of `audit-js` f524 used, to confirm the result without pushing a tag.

## Answer looks like

The release-mode `audit-js` run exits 0, or blocks only on advisories with a reviewed waiver whose comment says why no patched version can be used. The Resolution lists each package with the version it moved to (or its waiver), and the run's summary line. f525 (check the next `v*` tag's `audit-js` run) is blocked by this ticket.
