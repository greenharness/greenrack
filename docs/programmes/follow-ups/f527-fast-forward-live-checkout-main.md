+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# Fast-forward the live checkout's `main` to `origin/main`

## Question

f517's session merged greenrack#428 but could not fast-forward `main` in the live checkout at `/Users/fredericrous/Developer/Perso/greenrack`, because it sits on another session's branch (`prog/follow-ups/f32-…`). Once that checkout is free, does `main` there match `origin/main`?

## Look at

- `greenbelay board --repo greenrack`: the checkout must have no live session before anything in it changes.
- `git -C <live checkout> status` and `git -C <live checkout> rev-parse main origin/main`.

## Answer looks like

When no live session works in the live checkout, `git -C <live checkout> pull --ff-only` on `main` leaves `main` equal to `origin/main`, and the Resolution gives both shas. If a session is still working there, the Resolution says so and the ticket stays open.

## Resolution

gist: the live checkout's `main` was fast-forwarded from `f762eab8e` to `f7767f2c1`, equal to `origin/main`, by a ref-only update; the checkout itself stays on the f32 branch.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f527-fast-forward-live-checkout-main.md

2026-12-23, `git fetch origin main:main` in `/Users/fredericrous/Developer/Perso/greenrack`, exit 0:

- before: `main` `f762eab8ef315ceaacfc9dae8c1220dda4f00764`, 379 commits behind;
- after: `main` and `origin/main` both `f7767f2c116f64fbf58661a73a1e7d6e87d9ac00`.

**Why not `pull --ff-only`.** `main` is not checked out there. The checkout is on `prog/follow-ups/f32-pinned-island-in-system-follower-canvas` with three staged, uncommitted files, so a pull on `main` needs a branch switch over them. `git fetch origin main:main` also accepts only a fast-forward, and touches no file and no index: the staged diff was the same before and after.

**No session works in the checkout's files.** The board names f361's session as the live owner; asked, it answered "free: I work only in ../greenrack-f361". The other live sessions started there (f526, two folds) edit in their own worktrees. The f32 session (`809b0d4f`) ended HELD on 2026-12-14.

**Fog.** The checkout's files stay at the f32 branch until f32 is relaunched or its staged edits are landed. That branch's one commit (`73de99323`) and the staged edits are not on origin.
