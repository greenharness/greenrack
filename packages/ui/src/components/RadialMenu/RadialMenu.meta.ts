import type {ComponentMeta} from '../component-meta'

export const meta: ComponentMeta = {
  description:
    'Radial (marking) menu for an object on a canvas, web only. It opens at the pointer on a right click, a long press (500 ms) or the menu key, and shows 2 to 8 pills on a ring, clockwise from the top. Press, drag toward a pill and release to select it in one gesture (a flick); release without moving to keep it open and click or tap a pill. Arrow keys move the highlight, Enter or Space selects, Escape closes and returns focus. The ring is kept inside the viewport, announced as a menu with each pill named by its label, and its enter motion is off under reduced motion. It replaces the native context menu for everything inside it. A keyboard open needs a focusable child.',
  whenToUse: [
    'Actions on an object of a canvas or diagram, opened where the pointer is',
    'A short, stable set of actions that benefit from muscle memory (a flick in a direction)',
  ],
  whenNotToUse: [
    'A button-anchored list of actions or links: use Menu',
    'More than 8 actions, or labels longer than a word or two: use Menu',
    'Picking a value: use Select',
    'Native: RadialMenu is web only',
  ],
  relatedTo: [
    {
      component: 'Menu',
      kind: 'contrast',
      relationship:
        'Menu opens from a trigger button and lists actions in a column; RadialMenu opens at a point on a canvas object',
    },
  ],
  example: `<RadialMenu
  label="Column actions"
  items={[
    {id: 'rename', label: 'Rename'},
    {id: 'note', label: 'Note'},
    {id: 'delete', label: 'Delete', tone: 'danger'},
  ]}
  onSelect={(id) => console.log(id)}
>
  <button type="button">orders.status</button>
</RadialMenu>`,
}
