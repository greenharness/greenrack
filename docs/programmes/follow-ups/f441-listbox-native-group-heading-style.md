+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The native `Listbox.Group` heading has a style of its own

## Question

Does the native `Listbox.Group` heading deserve its own text style? It reuses
the muted style of the empty message (greenrack#364, f438's last low review
finding), so a heading and an empty message look alike on a device.

## Look at

- `packages/ui/src/components/Listbox/`, the native group and its styles.

## Answer looks like

The native group heading takes a style from tokens that matches the web
heading (an overline or label preset), or the ticket records why the shared
style stays. Checked on the iOS simulator in light and dark.

## Resolution

gist: The native `Listbox.Group` heading has its own style, `groupLabel`, copying the web heading's tokens (small, muted, left aligned); `Empty` keeps its centred style.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f441-listbox-native-group-heading-style.md

### Evidence

- Code and test: greenrack#375 (`native.css.ts`, `Listbox.native.tsx`, `listbox-native-group-heading.test.ts`).
- iOS simulator (iPhone 17 Pro, iOS 26.5, dev build, a two-group fixture, the layout's ThemeProvider set to `light` or left on its dark default for the capture): in both, "Fruit" and "Vegetables" are small, muted and left aligned; "No more results" stays centred; see `assets/f441-native-group-heading-dark.png` and `assets/f441-native-group-heading-light.png`. The dev-build toasts in the captures are the fixture's (a nested ScrollView), not Listbox.
- Contrast, computed from token values (not observed): `textMuted` on `bg` 8.86 and on `bgCard` 8.13 in light.
- Not run: the VoiceOver check of two group headings (a host has no screen reader an agent can drive) and a header-role assertion in the native test; listed as leftovers for the fold to file.
