import type {ComponentMeta} from '../component-meta'

export const meta: ComponentMeta = {
  description:
    'Body and label typography component. Renders a span, paragraph or div with design system typography presets. Use for all non-heading text content. `id`, `title` and the global ARIA attributes (`aria-hidden`, `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-details`, `aria-live`, `aria-atomic`, `aria-busy`, `aria-current`, `aria-owns`, `aria-keyshortcuts`) reach the rendered element (span, p or div); role-specific ones such as `aria-checked` are not forwarded: `aria-hidden` hides a decorative glyph or a duplicate of nearby text (a step number inside a `role="list"` list, whose position the screen reader already announces), and `id` lets another element\'s `aria-describedby` name it. On the web, do not name plain text with `aria-label` or `aria-labelledby`: ARIA prohibits naming a generic or paragraph element, and its label is not announced, so keep the visible wording meaningful. `title` (a string) is the full text of a `truncate`d line, shown on hover with a pointer; it is no way to reach essential content from touch or a keyboard, so keep what matters in the visible text. On native `title` is dropped before react-strict-dom (which rejects it with a dev error and maps it to nothing), so there is no hover hint there. Also on native, react-strict-dom 0.0.55 maps `aria-hidden`, `aria-label` (as accessibilityLabel) and `id`, and drops `aria-describedby` and `aria-current`.',
  whenToUse: [
    'Body text (paragraphs, descriptions)',
    'UI labels and metadata',
    'Captions, code snippets, and overline eyebrows above a Heading',
  ],
  whenNotToUse: [
    'Page, section or group titles — use Heading, even in overline style (variant="overline")',
    'Form field labels — use Field.Label (auto-binds to form)',
    "A form field's hint or error — use Field.Description or Field.Error, which wire aria-describedby",
  ],
  relatedTo: [
    {
      component: 'Heading',
      kind: 'contrast',
      relationship: 'Heading for semantic h1-h6; Text for body/label',
    },
  ],
  example: `<Stack gap="xs">
  <Text variant="label">Email</Text>
  <Text variant="bodySm" color="muted">We will never share your email.</Text>
  <Text variant="code">user@example.com</Text>
</Stack>`,
}
