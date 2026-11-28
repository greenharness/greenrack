# Full reviews: f152 AppShell page overflow

Round 1 (body 51ce537cc25d, 546 words):

- backend: approve-with-changes. High: ship as minor and check f123's routes. Medium: check computed style and built CSS. Low: vague rows. All accepted.
- typescript: approve-with-changes. Medium: tall content so the sticky check can scroll. Low: state each check's width. Accepted.
- react: approve-with-changes. Medium: assert on the frame; WCAG 1.4.10 ScrollArea advice in the JSDoc. Low: full-bleed children. Accepted.
- ui-design: approve-with-changes. Medium: frame scrollWidth; a CodeBlock must still scroll. Accepted.
- tui: approve-with-changes. High: the JSDoc reaches `packages/cli/registry.json`; regenerate and check. Accepted.
- unix: approve, no findings.

Round 2 (body 9d2d9b8947b6): all six approve. Carried into implementation (low):

- The `AsideBelowBar` row reads "equals `appBarH`"; the story asserts `appBarH + spacing.lg` (85 px) at phone width and `spacing.lg` at desktop.
- The CLI lookup row needs `pnpm --filter @greenharness/greenrack-cli build` first, then the workspace bin, never the published package.
- Nothing else.

codex: not installed.
