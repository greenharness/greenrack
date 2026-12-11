+++
type = "task"
mode = "afk"
status = "open"
blocked_by = []
repos = ["greenrack"]
+++

# Inline `rem` lineHeight scales once: find out why before f28 divides the scale

## Question

f29 measured that a `lineHeight` written inline as `'2rem'` on a `fontSize: 16` text box scales once on iOS (32 pt at scale 1, 57.3 pt at 1.786, 84.7 pt at 2.643), while the `rem` `lineHeight` tokens `lineHeight3` and `lineHeight7` scale twice. Why does the inline `rem` value resolve once, and does every inline `rem` `lineHeight` behave the same way?

## Look at

- The Resolution of f29 (greenrack#284), rows C, D and E of its table, and the cause it leaves as a hypothesis (react-strict-dom resolving an inline `rem` at the root size on that path).
- The Resolution of f28 (the root fix that divides the scale out of `fontSize` and `lineHeight`): this answer decides whether that fix must treat inline `rem` values differently.
- How react-strict-dom resolves `rem` in `css.create` against `css.defineVars` (the token path) and in an inline style, in the version the repository installs.

## Answer looks like

A measured line box at font scales 1, 1.786 and 2.643 for an inline `rem` `lineHeight`, and for `lineHeight1`, `lineHeight2`, `lineHeight4`, `lineHeight5`, `lineHeight6`, `lineHeight8` and `lineHeight9` from `typography.css.ts` (every token f29 did not measure). Then one of: the cause, with the code path that resolves it, or a plain statement that it is not known. The result is recorded in the Resolution, and f28's fix must not shrink an inline `rem` value that was never scaled by react-strict-dom.

## Resolution
