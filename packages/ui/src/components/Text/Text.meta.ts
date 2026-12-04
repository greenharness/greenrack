import type {ComponentMeta} from '../component-meta'

export const meta: ComponentMeta = {
  description:
    'Body and label typography component. Renders a span, paragraph or div with design system typography presets. Use for all non-heading text content. `id` and every `aria-*` attribute reach the rendered element (span, p or div): `aria-hidden` hides a decorative glyph or a duplicate of nearby text (a step number inside a `role="list"` list, whose position the screen reader already announces), and `id` lets another element\'s `aria-describedby` name it. On the web, do not name plain text with `aria-label`: a generic element\'s label is not announced, so keep the visible wording meaningful. On native, react-strict-dom 0.0.55 maps `aria-hidden`, `aria-label` (as accessibilityLabel) and `id`, and drops `aria-describedby` and `aria-current`.',
  whenToUse: [
    'Body text (paragraphs, descriptions)',
    'UI labels and metadata',
    'Captions, code snippets, and overline eyebrows above a Heading',
  ],
  whenNotToUse: [
    'Page, section or group titles — use Heading, even in overline style (variant="overline")',
    'Form field labels — use Field.Label (auto-binds to form)',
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
