import type {Meta, StoryObj} from '@storybook/react'
import {expect, fn, waitFor, within} from 'storybook/test'
import {css, html} from 'react-strict-dom'
import {colors} from '@greenharness/greenrack-tokens/tokens/colors.css'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'
import {borders} from '@greenharness/greenrack-tokens/tokens/borders.css'
import {spacing, radii} from '@greenharness/greenrack-tokens/tokens/spacing.css'
import {RadialMenu, type RadialMenuItem} from './RadialMenu'
import {Dialog} from '../Dialog/Dialog'

const meta: Meta = {
  title: 'Components/RadialMenu',
  parameters: {layout: 'fullscreen'},
}

export default meta
type Story = StoryObj

const styles = css.create({
  stage: {minHeight: sizes.heroMinH, padding: spacing.xl},
  target: {
    display: 'inline-block',
    padding: spacing.md,
    borderRadius: radii.sm,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    backgroundColor: colors.bgCard,
    color: colors.text,
  },
})

const ITEMS: RadialMenuItem[] = [
  {id: 'rename', label: 'Rename'},
  {id: 'note', label: 'Note'},
  {id: 'delete', label: 'Delete', tone: 'danger'},
  {id: 'ref', label: 'Ref', disabled: true},
]

const selected = fn()

function Demo({
  items = ITEMS,
  onSelect = selected,
  onOpenChange,
}: {
  items?: RadialMenuItem[]
  onSelect?: (id: string) => void
  onOpenChange?: (open: boolean) => void
}) {
  return (
    <html.div style={styles.stage}>
      <RadialMenu
        items={items}
        onSelect={onSelect}
        onOpenChange={onOpenChange}
        label="Column actions"
      >
        <html.button type="button" style={styles.target}>
          orders.status
        </html.button>
      </RadialMenu>
    </html.div>
  )
}

export const Default: Story = {render: () => <Demo />}

function fire(
  el: Element | Window,
  type: string,
  init: PointerEventInit & {clientX?: number; clientY?: number},
) {
  el.dispatchEvent(
    new PointerEvent(type, {bubbles: true, cancelable: true, composed: true, ...init}),
  )
}

const menu = () => document.querySelector<HTMLElement>('[role="menu"]')
const pill = (name: string) => within(document.body).getByRole('menuitem', {name})

export const FlickSelects: Story = {
  render: () => <Demo onSelect={selected} />,
  play: async ({canvas}) => {
    selected.mockClear()
    const target = canvas.getByRole('button', {name: 'orders.status'})
    const rect = target.getBoundingClientRect()
    const x = rect.left + 20
    const y = rect.top + 150
    const base = {pointerId: 7, pointerType: 'mouse', isPrimary: true}
    fire(target, 'pointerdown', {...base, button: 2, buttons: 2, clientX: x, clientY: y})
    await waitFor(() => expect(menu()).not.toBeNull())
    // Item 0 (Rename) sits straight up: drag up past the dead zone and release.
    fire(window, 'pointermove', {...base, clientX: x, clientY: y - 60})
    fire(window, 'pointerup', {...base, button: 2, clientX: x, clientY: y - 60})
    await waitFor(() => expect(selected).toHaveBeenCalledWith('rename'))
    await waitFor(() => expect(menu()).toBeNull())
    // The contextmenu event Windows fires after pointerup must not reopen it.
    target.dispatchEvent(
      new MouseEvent('contextmenu', {bubbles: true, cancelable: true, clientX: x, clientY: y}),
    )
    expect(menu()).toBeNull()
  },
}

export const ClickMode: Story = {
  render: () => <Demo onSelect={selected} />,
  play: async ({canvas, userEvent}) => {
    selected.mockClear()
    const target = canvas.getByRole('button', {name: 'orders.status'})
    const rect = target.getBoundingClientRect()
    const at = {clientX: rect.left + 20, clientY: rect.top + 150}
    const base = {pointerId: 3, pointerType: 'mouse', isPrimary: true}
    fire(target, 'pointerdown', {...base, button: 2, buttons: 2, ...at})
    fire(window, 'pointerup', {...base, button: 2, ...at})
    await waitFor(() => expect(menu()).not.toBeNull())
    await userEvent.click(pill('Note'))
    await waitFor(() => expect(selected).toHaveBeenCalledWith('note'))
    expect(menu()).toBeNull()
  },
}

export const DisabledAndDangerSemantics: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    const target = canvas.getByRole('button', {name: 'orders.status'})
    target.dispatchEvent(
      new MouseEvent('contextmenu', {bubbles: true, cancelable: true, clientX: 200, clientY: 200}),
    )
    await waitFor(() => expect(menu()).not.toBeNull())
    // The enter animation starts at opacity 0.
    await waitFor(() =>
      expect(within(document.body).getByRole('menu', {name: 'Column actions'})).toBeVisible(),
    )
    expect(within(document.body).getAllByRole('menuitem')).toHaveLength(4)
    expect(pill('Ref')).toHaveAttribute('aria-disabled', 'true')
  },
}

export const KeyboardOpensAndSelects: Story = {
  render: () => <Demo onSelect={selected} />,
  play: async ({canvas, userEvent}) => {
    selected.mockClear()
    const target = canvas.getByRole('button', {name: 'orders.status'})
    target.focus()
    // The menu key and Shift+F10 fire contextmenu with detail 0 and 0,0.
    target.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        detail: 0,
        clientX: 0,
        clientY: 0,
      }),
    )
    await waitFor(() => expect(menu()).toHaveFocus())
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(menu()).toHaveAttribute('aria-activedescendant', pill('Note').id)
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    // Wraps from the first item to the last enabled one, skipping the disabled Ref.
    expect(menu()).toHaveAttribute('aria-activedescendant', pill('Delete').id)
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(selected).toHaveBeenCalledWith('delete'))
    expect(menu()).toBeNull()
    expect(target).toHaveFocus()
  },
}

export const EscapeClosesAndRestoresFocus: Story = {
  render: () => <Demo />,
  play: async ({canvas, userEvent}) => {
    const target = canvas.getByRole('button', {name: 'orders.status'})
    target.focus()
    target.dispatchEvent(
      new MouseEvent('contextmenu', {bubbles: true, cancelable: true, clientX: 100, clientY: 100}),
    )
    await waitFor(() => expect(menu()).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(menu()).toBeNull())
    expect(document.activeElement).toBe(target)
  },
}

export const LongPressOpensOnTouch: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    const target = canvas.getByRole('button', {name: 'orders.status'})
    const rect = target.getBoundingClientRect()
    const at = {clientX: rect.left + 10, clientY: rect.top + 120}
    const base = {pointerId: 11, pointerType: 'touch', isPrimary: true}
    // Moving past the slop before 500 ms cancels the press.
    fire(target, 'pointerdown', {...base, button: 0, ...at})
    fire(window, 'pointermove', {...base, clientX: at.clientX + 30, clientY: at.clientY})
    await new Promise((resolve) => setTimeout(resolve, 650))
    expect(menu()).toBeNull()
    // A still press opens it after 500 ms.
    fire(target, 'pointerdown', {...base, pointerId: 12, button: 0, ...at})
    await waitFor(() => expect(menu()).not.toBeNull(), {timeout: 1500})
    // A primary mouse press never opens it.
    fire(window, 'pointerup', {...base, pointerId: 12, ...at})
  },
}

export const MousePrimaryPressDoesNotOpen: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    const target = canvas.getByRole('button', {name: 'orders.status'})
    fire(target, 'pointerdown', {
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      clientX: 50,
      clientY: 50,
    })
    await new Promise((resolve) => setTimeout(resolve, 650))
    expect(menu()).toBeNull()
  },
}

export const PointerCancelClosesAndCleansUp: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    const target = canvas.getByRole('button', {name: 'orders.status'})
    const base = {pointerId: 5, pointerType: 'mouse', isPrimary: true}
    fire(target, 'pointerdown', {...base, button: 2, buttons: 2, clientX: 200, clientY: 200})
    await waitFor(() => expect(menu()).not.toBeNull())
    fire(window, 'pointercancel', {...base})
    await waitFor(() => expect(menu()).toBeNull())
    // A later move or release with that pointer does nothing.
    fire(window, 'pointermove', {...base, clientX: 200, clientY: 100})
    fire(window, 'pointerup', {...base, clientX: 200, clientY: 100})
    expect(menu()).toBeNull()
  },
}

export const OutsidePressCloses: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    const target = canvas.getByRole('button', {name: 'orders.status'})
    target.dispatchEvent(
      new MouseEvent('contextmenu', {bubbles: true, cancelable: true, clientX: 200, clientY: 200}),
    )
    await waitFor(() => expect(menu()).not.toBeNull())
    fire(document.body, 'pointerdown', {
      pointerId: 99,
      pointerType: 'mouse',
      button: 0,
      clientX: 5,
      clientY: 5,
    })
    await waitFor(() => expect(menu()).toBeNull())
  },
}

export const ClampsInsideTheViewport: Story = {
  render: () => (
    <Demo
      items={[
        {id: '1', label: 'One'},
        {id: '2', label: 'Two'},
        {id: '3', label: 'Three'},
        {id: '4', label: 'Four'},
        {id: '5', label: 'Five'},
        {id: '6', label: 'Six'},
        {id: '7', label: 'Seven'},
        {id: '8', label: 'Eight is a long label'},
      ]}
    />
  ),
  play: async ({canvas}) => {
    const target = canvas.getByRole('button', {name: 'orders.status'})
    const w = document.documentElement.clientWidth
    const h = document.documentElement.clientHeight
    for (const [x, y] of [
      [1, 1],
      [w - 1, 1],
      [1, h - 1],
      [w - 1, h - 1],
    ] as const) {
      target.dispatchEvent(
        new MouseEvent('contextmenu', {bubbles: true, cancelable: true, clientX: x, clientY: y}),
      )
      await waitFor(() => expect(menu()).not.toBeNull())
      for (const item of within(document.body).getAllByRole('menuitem')) {
        const r = item.getBoundingClientRect()
        expect(r.left).toBeGreaterThanOrEqual(0)
        expect(r.top).toBeGreaterThanOrEqual(0)
        expect(r.right).toBeLessThanOrEqual(w)
        expect(r.bottom).toBeLessThanOrEqual(h)
      }
      menu()?.focus()
      document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))
      fire(document.body, 'pointerdown', {pointerId: 98, pointerType: 'mouse', button: 0})
      await waitFor(() => expect(menu()).toBeNull())
    }
  },
}

export const ReducedMotionHasNoAnimation: Story = {
  render: () => <Demo />,
  parameters: {chromatic: {prefersReducedMotion: 'reduce'}},
  play: async ({canvas}) => {
    const target = canvas.getByRole('button', {name: 'orders.status'})
    target.dispatchEvent(
      new MouseEvent('contextmenu', {bubbles: true, cancelable: true, clientX: 200, clientY: 200}),
    )
    await waitFor(() => expect(menu()).not.toBeNull())
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const name = getComputedStyle(menu()!).animationName
    // Storybook's browser runs with motion allowed unless emulated: assert the
    // rule that holds in each mode.
    if (reduced) expect(name).toBe('none')
    else expect(name).not.toBe('none')
  },
}

export const TooFewItemsDoesNotOpen: Story = {
  render: () => <Demo items={[{id: 'only', label: 'Only'}]} />,
  play: async ({canvas}) => {
    const target = canvas.getByRole('button', {name: 'orders.status'})
    target.dispatchEvent(
      new MouseEvent('contextmenu', {bubbles: true, cancelable: true, clientX: 200, clientY: 200}),
    )
    expect(menu()).toBeNull()
  },
}

export const InsideADialog: Story = {
  render: () => (
    <Dialog.Root defaultOpen>
      <Dialog.Portal>
        <Dialog.Title>Columns</Dialog.Title>
        <Demo />
      </Dialog.Portal>
    </Dialog.Root>
  ),
  play: async () => {
    const target = await within(document.body).findByRole('button', {name: 'orders.status'})
    target.dispatchEvent(
      new MouseEvent('contextmenu', {bubbles: true, cancelable: true, clientX: 300, clientY: 300}),
    )
    await waitFor(() => expect(menu()).not.toBeNull())
    const dialog = within(document.body).getByRole('dialog')
    expect(Number(getComputedStyle(menu()!).zIndex)).toBeGreaterThan(
      Number(getComputedStyle(dialog.parentElement ?? dialog).zIndex || 0),
    )
  },
}
