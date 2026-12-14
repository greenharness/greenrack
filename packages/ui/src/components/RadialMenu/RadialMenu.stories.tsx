import type {Meta, StoryObj} from '@storybook/react'
import {expect, fn, spyOn, waitFor, within} from 'storybook/test'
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
const openChanges = fn()

function Demo({items = ITEMS}: {items?: readonly RadialMenuItem[]}) {
  return (
    <html.div style={styles.stage}>
      <RadialMenu
        items={items}
        onSelect={selected}
        onOpenChange={openChanges}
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

function firePointer(target: EventTarget, type: string, init: PointerEventInit) {
  target.dispatchEvent(
    new PointerEvent(type, {bubbles: true, cancelable: true, composed: true, ...init}),
  )
}

function fireContextMenu(target: Element, init: MouseEventInit) {
  target.dispatchEvent(new MouseEvent('contextmenu', {bubbles: true, cancelable: true, ...init}))
}

const findMenu = () => within(document.body).queryByRole('menu', {name: 'Column actions'})
const findPill = (name: string) => within(document.body).getByRole('menuitem', {name})
const targetButton = (canvas: ReturnType<typeof within>) =>
  canvas.getByRole('button', {name: 'orders.status'})

// Negative cases must outwait the 500 ms long press to mean anything.
const outwaitLongPress = () => new Promise((resolve) => setTimeout(resolve, 650))

export const FlickSelects: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    selected.mockClear()
    const target = targetButton(canvas)
    const rect = target.getBoundingClientRect()
    const pressX = rect.left + 20
    const pressY = rect.top + 150
    const mouse = {pointerId: 7, pointerType: 'mouse', isPrimary: true}
    firePointer(target, 'pointerdown', {
      ...mouse,
      button: 2,
      buttons: 2,
      clientX: pressX,
      clientY: pressY,
    })
    await waitFor(() => expect(findMenu()).not.toBeNull())
    // Item 0 (Rename) sits straight up: drag up past the dead zone and release.
    firePointer(window, 'pointermove', {...mouse, clientX: pressX, clientY: pressY - 60})
    firePointer(window, 'pointerup', {...mouse, button: 2, clientX: pressX, clientY: pressY - 60})
    await waitFor(() => expect(selected).toHaveBeenCalledWith('rename'))
    await waitFor(() => expect(findMenu()).toBeNull())
    // The contextmenu event Windows fires after pointerup must not reopen it.
    openChanges.mockClear()
    fireContextMenu(target, {clientX: pressX, clientY: pressY})
    expect(openChanges).not.toHaveBeenCalled()
    expect(findMenu()).toBeNull()
  },
}

export const ClickMode: Story = {
  render: () => <Demo />,
  play: async ({canvas, userEvent}) => {
    selected.mockClear()
    const target = targetButton(canvas)
    const rect = target.getBoundingClientRect()
    const point = {clientX: rect.left + 20, clientY: rect.top + 150}
    const mouse = {pointerId: 3, pointerType: 'mouse', isPrimary: true}
    firePointer(target, 'pointerdown', {...mouse, button: 2, buttons: 2, ...point})
    firePointer(window, 'pointerup', {...mouse, button: 2, ...point})
    await waitFor(() => expect(findMenu()).not.toBeNull())
    await userEvent.click(findPill('Note'))
    await waitFor(() => expect(selected).toHaveBeenCalledWith('note'))
    expect(findMenu()).toBeNull()
  },
}

export const SemanticsAndTones: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    const target = targetButton(canvas)
    fireContextMenu(target, {clientX: 200, clientY: 200})
    await waitFor(() => expect(findMenu()).not.toBeNull())
    // The enter animation starts at opacity 0.
    await waitFor(() => expect(findMenu()).toBeVisible())
    expect(within(document.body).getAllByRole('menuitem')).toHaveLength(4)
    expect(findPill('Ref')).toHaveAttribute('aria-disabled', 'true')
    expect(findPill('Rename')).not.toHaveAttribute('aria-disabled')
    expect(getComputedStyle(findPill('Delete')).color).not.toBe(
      getComputedStyle(findPill('Rename')).color,
    )
  },
}

export const KeyboardOpensAndSelects: Story = {
  render: () => <Demo />,
  play: async ({canvas, userEvent}) => {
    selected.mockClear()
    const target = targetButton(canvas)
    target.focus()
    // The menu key and Shift+F10 fire contextmenu with detail 0 and 0,0.
    fireContextMenu(target, {detail: 0, clientX: 0, clientY: 0})
    await waitFor(() => expect(findMenu()).toHaveFocus())
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(findMenu()).toHaveAttribute('aria-activedescendant', findPill('Note').id)
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    // Wraps from the first item to the last enabled one, skipping the disabled Ref.
    expect(findMenu()).toHaveAttribute('aria-activedescendant', findPill('Delete').id)
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(selected).toHaveBeenCalledWith('delete'))
    expect(findMenu()).toBeNull()
    expect(target).toHaveFocus()
  },
}

export const EscapeAndTabRestoreFocus: Story = {
  render: () => <Demo />,
  play: async ({canvas, userEvent}) => {
    const target = targetButton(canvas)
    target.focus()
    fireContextMenu(target, {clientX: 100, clientY: 100})
    await waitFor(() => expect(findMenu()).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(findMenu()).toBeNull())
    expect(document.activeElement).toBe(target)
    // Tab: focus is back on the target by the time the browser's own Tab step
    // runs, so it moves on from the target, not from a removed popup. (user-event
    // would step from the popup it dispatched to, so the keydown is sent by hand.)
    fireContextMenu(target, {clientX: 100, clientY: 100})
    await waitFor(() => expect(findMenu()).toHaveFocus())
    findMenu()!.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'Tab', bubbles: true, cancelable: true}),
    )
    expect(document.activeElement).toBe(target)
    await waitFor(() => expect(findMenu()).toBeNull())
  },
}

export const LongPressOpensOnTouch: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    const target = targetButton(canvas)
    const rect = target.getBoundingClientRect()
    const point = {clientX: rect.left + 10, clientY: rect.top + 120}
    const touch = {pointerType: 'touch', isPrimary: true, button: 0}
    // Moving past the slop before 500 ms cancels the press.
    firePointer(target, 'pointerdown', {...touch, pointerId: 11, ...point})
    firePointer(window, 'pointermove', {
      ...touch,
      pointerId: 11,
      clientX: point.clientX + 30,
      clientY: point.clientY,
    })
    await outwaitLongPress()
    expect(findMenu()).toBeNull()
    // A still press opens it after 500 ms; Android then fires contextmenu.
    firePointer(target, 'pointerdown', {...touch, pointerId: 12, ...point})
    await waitFor(() => expect(findMenu()).toHaveFocus(), {timeout: 1500})
    // A release inside the dead zone keeps it open for a tap; a tap outside then
    // closes it, and Android's late contextmenu must not reopen it.
    firePointer(window, 'pointerup', {...touch, pointerId: 12, ...point})
    firePointer(document.body, 'pointerdown', {...touch, pointerId: 13, clientX: 5, clientY: 5})
    await waitFor(() => expect(findMenu()).toBeNull())
    openChanges.mockClear()
    fireContextMenu(target, point)
    expect(openChanges).not.toHaveBeenCalled()
    expect(findMenu()).toBeNull()
  },
}

export const MousePrimaryPressDoesNotOpen: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    const target = targetButton(canvas)
    firePointer(target, 'pointerdown', {
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      clientX: 50,
      clientY: 50,
    })
    await outwaitLongPress()
    expect(findMenu()).toBeNull()
  },
}

export const PointerCancelClosesAndCleansUp: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    const target = targetButton(canvas)
    const added = spyOn(window, 'addEventListener')
    const removed = spyOn(window, 'removeEventListener')
    const mouse = {pointerId: 5, pointerType: 'mouse', isPrimary: true}
    firePointer(target, 'pointerdown', {
      ...mouse,
      button: 2,
      buttons: 2,
      clientX: 200,
      clientY: 200,
    })
    await waitFor(() => expect(findMenu()).not.toBeNull())
    firePointer(window, 'pointercancel', mouse)
    await waitFor(() => expect(findMenu()).toBeNull())
    const count = (spy: typeof added, type: string) =>
      spy.mock.calls.filter(([name]) => name === type).length
    for (const type of ['pointermove', 'pointerup', 'pointercancel', 'blur']) {
      expect(count(added, type)).toBeGreaterThan(0)
      expect(count(removed, type)).toBeGreaterThanOrEqual(count(added, type))
    }
    added.mockRestore()
    removed.mockRestore()
    // A later move or release with that pointer does nothing.
    selected.mockClear()
    firePointer(window, 'pointermove', {...mouse, clientX: 200, clientY: 100})
    firePointer(window, 'pointerup', {...mouse, clientX: 200, clientY: 100})
    expect(selected).not.toHaveBeenCalled()
    expect(findMenu()).toBeNull()
  },
}

export const OutsidePressCloses: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    const target = targetButton(canvas)
    fireContextMenu(target, {clientX: 200, clientY: 200})
    await waitFor(() => expect(findMenu()).not.toBeNull())
    firePointer(document.body, 'pointerdown', {
      pointerId: 99,
      pointerType: 'mouse',
      button: 0,
      clientX: 5,
      clientY: 5,
    })
    await waitFor(() => expect(findMenu()).toBeNull())
  },
}

const EIGHT_ITEMS: RadialMenuItem[] = [
  {id: '1', label: 'One'},
  {id: '2', label: 'Two'},
  {id: '3', label: 'Three'},
  {id: '4', label: 'Four'},
  {id: '5', label: 'Five'},
  {id: '6', label: 'Six'},
  {id: '7', label: 'Seven'},
  {id: '8', label: 'Eight is a rather long label'},
]

export const ClampsInsideAPhoneViewport: Story = {
  render: () => <Demo items={EIGHT_ITEMS} />,
  play: async ({canvas}) => {
    // Imported where it runs: Storybook's own UI has no vitest browser mode.
    const {page} = await import('vitest/browser')
    const {innerWidth, innerHeight} = window
    await page.viewport(360, 640)
    try {
      const target = targetButton(canvas)
      const viewportWidth = document.documentElement.clientWidth
      const viewportHeight = document.documentElement.clientHeight
      expect(viewportWidth).toBeLessThanOrEqual(360)
      const corners = [
        {clientX: 1, clientY: 1},
        {clientX: viewportWidth - 1, clientY: 1},
        {clientX: 1, clientY: viewportHeight - 1},
        {clientX: viewportWidth - 1, clientY: viewportHeight - 1},
      ]
      for (const corner of corners) {
        fireContextMenu(target, corner)
        await waitFor(() => expect(findMenu()).not.toBeNull())
        for (const pill of within(document.body).getAllByRole('menuitem')) {
          const pillRect = pill.getBoundingClientRect()
          expect(pillRect.left).toBeGreaterThanOrEqual(0)
          expect(pillRect.top).toBeGreaterThanOrEqual(0)
          expect(pillRect.right).toBeLessThanOrEqual(viewportWidth)
          expect(pillRect.bottom).toBeLessThanOrEqual(viewportHeight)
          // The label is capped, never wider than 96 px.
          expect(pillRect.width).toBeLessThanOrEqual(96)
        }
        firePointer(document.body, 'pointerdown', {pointerId: 98, pointerType: 'mouse', button: 0})
        await waitFor(() => expect(findMenu()).toBeNull())
      }
    } finally {
      await page.viewport(innerWidth, innerHeight)
    }
  },
}

export const ReducedMotionHasNoAnimation: Story = {
  render: () => <Demo />,
  play: async ({canvas}) => {
    const target = targetButton(canvas)
    // The base CDPSession type is empty; the Chromium provider's session has `send`.
    const {cdp} = await import('vitest/browser')
    const session = cdp() as unknown as {
      send: (method: string, params: object) => Promise<unknown>
    }
    const emulate = (value: 'reduce' | 'no-preference') =>
      session.send('Emulation.setEmulatedMedia', {
        features: [{name: 'prefers-reduced-motion', value}],
      })
    try {
      await emulate('no-preference')
      fireContextMenu(target, {clientX: 200, clientY: 200})
      await waitFor(() => expect(findMenu()).not.toBeNull())
      expect(getComputedStyle(findMenu()!).animationName).not.toBe('none')
      firePointer(document.body, 'pointerdown', {pointerId: 97, pointerType: 'mouse', button: 0})
      await waitFor(() => expect(findMenu()).toBeNull())
      await emulate('reduce')
      fireContextMenu(target, {clientX: 200, clientY: 200})
      await waitFor(() => expect(findMenu()).not.toBeNull())
      expect(getComputedStyle(findMenu()!).animationName).toBe('none')
    } finally {
      await emulate('no-preference')
    }
  },
}

export const TooFewItemsDoesNotOpen: Story = {
  render: () => <Demo items={[{id: 'only', label: 'Only'}]} />,
  play: async ({canvas}) => {
    openChanges.mockClear()
    const target = targetButton(canvas)
    fireContextMenu(target, {clientX: 200, clientY: 200})
    expect(openChanges).not.toHaveBeenCalled()
    expect(findMenu()).toBeNull()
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
    fireContextMenu(target, {clientX: 300, clientY: 300})
    await waitFor(() => expect(findMenu()).not.toBeNull())
    // The ring covers the dialog and every layer it sits in.
    const ring = findMenu()!
    const ringLayer = Number(getComputedStyle(ring).zIndex)
    let dialogLayer = 0
    for (
      let node: Element | null = within(document.body).getByRole('dialog');
      node && !node.contains(ring);
      node = node.parentElement
    ) {
      dialogLayer = Math.max(dialogLayer, Number(getComputedStyle(node).zIndex) || 0)
    }
    expect(dialogLayer).toBeGreaterThan(0)
    expect(ringLayer).toBeGreaterThan(dialogLayer)
  },
}
