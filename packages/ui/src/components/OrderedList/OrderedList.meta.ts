import type {ComponentMeta} from '../component-meta'

export const meta: ComponentMeta = {
  description:
    'A short numbered list of text, each number drawn in a cell of its own beside the item\'s content, so wrapped lines start under the text, not under the number. Root is an ol (role="list"); each Item shows its number ("1", "2", … followed by a period) end-aligned in a cell at least 1.625em wide on the web (it grows with the text) and sizes.listMarkerW on native, so single and double digits line up (on native at the default text size: React Native scales text with the system setting and the cell does not). Each Item is numbered by its position among Root\'s children, from `start` (default 1): `false`, `null` and bare text are skipped, a Fragment counts as one item, and a component of your own that wraps an Item must render exactly one. Root takes `gap` (spacing scale, default xs) and `variant` (bodySm or bodyMd, default bodyMd), shared by the numbers and the text. An Item takes any node, and `aria-current="step"` to mark the current step of a sequence for assistive tech: it draws nothing, so a visible list shows the current step itself. That attribute reaches the list item on the web only (react-strict-dom 0.0.55 drops it on native). On the web the number is aria-hidden: the list role keeps the "1 of 5" position announcement, and an item reads without its number. On native the number is not hidden, because React Native announces no list position. Compound component — Root is required.',
  whenToUse: [
    'Short numbered instructions: 1. Open Settings, then Security; 2. Turn on the passkey',
    'A sequence of steps whose order matters, read rather than acted on',
  ],
  whenNotToUse: [
    'Rendered Markdown or CMS HTML — use Prose, which styles its own ol',
    'Choosing a step or drilling down — use SteppedList',
    'Rows you press, select or follow — use List',
  ],
  anatomy: {
    required: ['Root', 'Item'],
  },
  relatedTo: [
    {
      component: 'Prose',
      kind: 'contrast',
      relationship:
        'Prose numbers the lists of Markdown it renders; OrderedList is the numbered list you write as JSX',
    },
    {
      component: 'SteppedList',
      kind: 'contrast',
      relationship:
        'SteppedList is a drill-down picker of steps; OrderedList is static numbered text',
    },
    {
      component: 'List',
      kind: 'contrast',
      relationship:
        'List holds interactive rows; OrderedList holds numbered text with no interaction',
    },
  ],
  example: `<OrderedList.Root>
  <OrderedList.Item>Open Settings, then Security.</OrderedList.Item>
  <OrderedList.Item>Choose Install a certificate.</OrderedList.Item>
  <OrderedList.Item>Pick the file you downloaded.</OrderedList.Item>
</OrderedList.Root>`,
}
