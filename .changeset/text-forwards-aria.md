---
'@greenharness/greenrack-ui': minor
---

`Text` forwards `id` and the global ARIA attributes to the element it renders, on `span`, `p` and `div`:

- `<Text aria-hidden>` keeps the attribute in the DOM, for a decorative glyph or a duplicate of nearby text. Before, `Text` dropped it.
- `<Text id>` can be named by another element's `aria-describedby` or `aria-labelledby`.
- The accepted attributes are `aria-hidden`, `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-details`, `aria-live`, `aria-atomic`, `aria-busy`, `aria-current`, `aria-owns` and `aria-keyshortcuts`, typed from react-strict-dom's span props. Role-specific attributes (`aria-checked`, `aria-expanded`…) are not forwarded, because they never fit the generic or paragraph role `Text` renders. They are a type error in an object of props, but TypeScript does not check hyphenated JSX attributes, so `<Text aria-checked>` still compiles and is dropped. `aria-label` and `aria-labelledby` are prohibited on those roles on the web too: they are kept for native, where `aria-label` becomes `accessibilityLabel`. Other props (`style`, `role`, `data-*`) are still not forwarded.
- On native, react-strict-dom maps `aria-hidden`, `aria-label` and `id`; `aria-describedby` and `aria-current` reach it but have no native mapping in 0.0.55.
