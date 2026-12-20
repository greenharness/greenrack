---
status: done
ticket: greenrack:follow-ups/f412-check-first-release-page-lists-prs
branch: prog/follow-ups/f412-check-first-release-page-lists-prs
repos: greenrack
adrs: none
---

# Check the first release page after f411 lists the merged PRs

## Goal

Record whether the first `v*` release after greenrack#344 lists the merged PRs.

## Findings

- v7.21.0 is the first tag containing #344; its body lists every PR since v7.20.0 and a Full Changelog link. Nothing to fix.

## Phases

- [x] Read `gh release view v7.21.0` and record it in the ticket Resolution (docs only, no code).
