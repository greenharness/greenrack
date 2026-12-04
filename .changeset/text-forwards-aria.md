---
'@greenharness/greenrack-ui': minor
---

`Text` forwards `id` and the global ARIA attributes to the element it renders, on `span`, `p` and `div`:

- `<Text aria-hidden>` keeps the attribute in the DOM, for a decorative glyph or a duplicate of nearby text. Before, `Text` dropped it.
- `<Text id>` can be named by another element's `aria-describedby` or `aria-labelledby`.
- The accepted attributes are `aria-hidden`, `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-details`, `aria-live`, `aria-atomic`, `aria-busy`, `aria-current`, `aria-owns` and `aria-keyshortcuts`, typed from react-strict-dom's span props. Role-specific attributes (`aria-checked`, `aria-expanded`…) are a type error, because ARIA does not allow them on the generic or paragraph role `Text` renders. Other props (`style`, `role`, `data-*`) are still not forwarded.
- On native, react-strict-dom maps `aria-hidden`, `aria-label` and `id`; `aria-describedby` and `aria-current` reach it but have no native mapping in 0.0.55.
