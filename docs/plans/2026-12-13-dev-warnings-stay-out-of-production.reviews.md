# Full reviews: Dev warnings stay out of production

All seats ran on sonnet; Codex at high effort.

## Round 1 (body d90e1f2bad57 → 84f2837647a5)

- backend — approve-with-changes (19k, 35 s). esbuild undeclared (accepted); native typecheck check (accepted); scan scope (dup of ui-design#2); placeholders (rejected: filled at F3); code-review line holds.
- lang:typescript — approve-with-changes (19k, 39 s). High: esbuild's browser platform defines `process.env.NODE_ENV` by default, so the no-define case never reaches the catch (accepted); esbuild devDependency (accepted); scan (dup); globals.d.ts comment (accepted); fresh vm context per case (accepted).
- react — approve-with-changes (18k, 34 s). High: same no-define gap (dup of lang#1); story verification (accepted); scan (dup); helper shape, bundle size, panel placeholder (rejected: no change).
- tui — approve-with-changes (15k, 19 s). Both prefixes in the browser check (accepted); changeset tells unbundled-page consumers (accepted); mode-named assertion message (accepted).
- ui-design — approve-with-changes (18k, 28 s). Exact story split (accepted); `process.env.NODE_ENV` only in isProduction.ts (accepted); esbuild resolution (dup); no design lookup; panel placeholder.
- unix — approve-with-changes (14k, 15 s). `process` stub SSR case (accepted); scan comments (dup); stderr stream (rejected: unchanged).

## Round 2 (body 7bf9405720bd)

- backend — approve-with-changes (25k, 11 s). Medium: the scan trips on comments (carried: globals.d.ts comment reworded, scan strips comments).
- lang:typescript — approve-with-changes (23k, 10 s). Same medium (carried); pre-filled native result (carried).
- react — approve (22k, 9 s).
- tui — approve-with-changes (18k, 6 s). Lows carried.
- ui-design — approve-with-changes (21k, 8 s). Lows carried (wording of the changeset for unbundled pages: a global `process` stub).
- unix — approve-with-changes (17k, 6 s). Low carried.

## Codex (body 7bf9405720bd → c3e1450f687d)

approve-with-changes. High: `spyOnWarn` (Field.stories.tsx:1094) suppresses console.warn, so a console-only browser check passes falsely — applied to the browser Verification line. Medium carried: esbuild test aliases `@greenharness/greenrack-tokens/theme` to its src; `pnpm-lock.yaml` follows the devDependency.

## Delta after Codex (body c3e1450f687d)

- backend — approve-with-changes (27k, 9 s). Medium carried: name the lockfile and the alias (both done in implementation).
- tui — approve-with-changes (20k, 8 s). Lows carried.
- unix — approve (18k, 8 s).

## Carried into implementation (9)

Scan strips comments; pre-filled native result replaced by the measured one; esbuild alias for tokens theme; lockfile update; changeset wording (global `process` stub for unbundled pages); `expect` message naming the production build; self-referential define tried first, with the text assertion as guard; Phase file list gains `pnpm-lock.yaml`; scan excludes `.d.ts` comments.
