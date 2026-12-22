+++
type = "task"
mode = "afk"
status = "open"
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
