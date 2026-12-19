+++
type = "task"
mode = "afk"
status = "closed"
blocked_by = []
repos = ["greenrack"]
+++

# The command-palette recipe is checked in both themes and with a screen reader

## Question

Does the `command-palette` recipe (greenrack#360, v7.22.0) read right in light
and dark, and does a screen reader announce its options and the "N results"
live region? t11 in kb-vision's triage-inbox ran neither check: its live region
is tested by text only.

## Look at

- The `CommandPalette` story in `Recipes.stories.tsx`.

## Answer looks like

Light and dark screenshots of the open palette, and a VoiceOver (or NVDA) pass
that names what is announced on open, on arrow keys and after typing. Anything
wrong is fixed or filed.

## Resolution

gist: the palette reads right in light, dark and high-contrast and its accessibility tree is correct; three findings filed, no VoiceOver pass possible on a headless host.

Checked on 2026-12-19 in Chromium against the `CommandPalette` story, each
theme, palette reopened by the Search button (screenshots of open, "vault" and
"zzz" states per theme: `~/.claude/greenbelay/attestations/f440/`).

**Themes.** Dialog, options, group labels, footer and Kbd are legible in all
three. Text contrast: option 12.3:1 to 17.4:1, group label and footer
8.0:1 to 8.7:1.

**Accessibility tree (proxy for a screen reader).** Dialog named "Command
palette", modal, focus lands on the combobox (name "Search commands",
`aria-expanded=true`, `aria-activedescendant` tracks the highlight, focus never
leaves the input). Listbox "Results"; four named groups; seven options, whose
names exclude the `aria-hidden` Kbd hints. Live region (`role=status`):
open "7 results"; ArrowDown unchanged (the option itself is what a screen
reader announces from `aria-activedescendant`); "vault" "2 results"; "zzz"
"No results", with `aria-activedescendant` removed.

**Not done: a real VoiceOver or NVDA pass.** This host has no screen reader
that an agent can drive; the tree above is what one would read. Filed as a
`hitl` ticket (leftovers below).

**Findings (not fixed here, filed by the fold):**

1. The highlighted row is a fill of 1.08:1 to 1.12:1 against the dialog and
   has no outline: WCAG 1.4.11 asks 3:1 for the indicator of the active item.
   The Kbd fill equals the highlight fill, so inside the active row only its
   border (1.2:1 light and dark) separates it.
2. `aria-selected` is `false` on the highlighted option; the pattern marks the
   active descendant `aria-selected=true`.
3. Input placeholder is 4.16:1 in dark (below 4.5:1) and the same grey in
   light and high-contrast.

decided-by: agent (ADR-0080); reopen: set status = "open" in docs/programmes/follow-ups/f440-command-palette-themes-and-screen-reader.md
