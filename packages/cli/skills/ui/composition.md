# Composition

Advisory: these lines flag layout habits to check, never a gate. They cover
mechanics, not direction: tokens already decide direction.

## Defaults

The design can earn each one. If it did not, rewrite the element.

- A Card inside a Card: flatten one level, or group with Stack
  (`greenrack/no-nested-card`).
- A page built only from identical icon, heading and text Cards: vary the
  structure with Grid, a Table or a List, and keep Cards for real groups.
- An overline above every section heading: drop it, and let Heading carry
  the section on its own.
- A big-number hero block: show the figure inline in Text, or in a Table row.
- A Dialog where neither interruption nor protected focus is needed: use a
  Popover, a DetailPanel or an inline Callout.

## Bans

Rewrite these whatever the design says.

- A one-sided accent bar on a rounded box: use a full border with the
  `borders` tokens, or a Badge or a Callout variant.
- Gradient text: use Text with a `colors` token, and `Heading` for emphasis.
- Glyphs or emoji standing in for icons: use Icon with a registered name.
