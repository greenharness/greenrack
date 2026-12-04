---
'@greenharness/greenrack-ui': minor
---

`Text` forwards `id` and every `aria-*` attribute to the element it renders, on `span`, `p` and `div`:

- `<Text aria-hidden>` keeps the attribute in the DOM, for a decorative glyph or a duplicate of nearby text. Before, `Text` dropped it.
- `<Text id>` can be named by another element's `aria-describedby` or `aria-labelledby`.
- The `aria-*` props are typed from react-strict-dom's own span props, so they follow it: an upgrade that adds one widens `Text` with it, and narrowing them later would be a breaking change. Other props (`style`, `role`, `data-*`) are still not forwarded.
- On native, react-strict-dom maps `aria-hidden`, `aria-label` and `id`; `aria-describedby` and `aria-current` reach it but have no native mapping in 0.0.55.
