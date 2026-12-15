import type {ComponentMeta} from '../component-meta'

export const meta: ComponentMeta = {
  description:
    'A placeholder drawn where content will land — text rows, a block, a circle — from tokens, pulsing until the content arrives. Decorative: hidden from assistive technology, so announce the load with a LiveRegion or aria-busy. The pulse stops under prefers-reduced-motion.',
  whenToUse: [
    'A list, card or panel whose shape is known while its data loads (rows, tiles, an avatar)',
    'A load long enough to be seen: show it after a short delay so a fast load does not flash',
  ],
  whenNotToUse: [
    'A load with no known shape, or a button or action in flight — use Spinner',
    'As the only signal that something is loading: it says nothing to a screen reader; pair it with a LiveRegion',
    'A range or a level — use Meter',
  ],
  relatedTo: [
    {
      component: 'Spinner',
      kind: 'contrast',
      relationship:
        'Spinner marks a wait with no shape and is announced; Skeleton previews the shape and is silent',
    },
    {
      component: 'LiveRegion',
      kind: 'composition',
      relationship:
        'LiveRegion announces the loading and the loaded state that Skeleton only draws',
    },
  ],
  example: `<div aria-busy="true">
  <Skeleton lines={3} />
  <Skeleton shape="block" />
</div>
<LiveRegion visuallyHidden>Loading</LiveRegion>`,
}
