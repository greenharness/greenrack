import type {Meta, StoryObj} from '@storybook/react'
import {expect, userEvent, waitFor, within} from 'storybook/test'
import {StrictMode, useState} from 'react'
import {css, html} from 'react-strict-dom'
import {Drawer} from './Drawer'
import {Dialog} from '../Dialog/Dialog'
import {Button} from '../Button/Button'
import {Text} from '../Text/Text'

// A Drawer and a Dialog share one counted body scroll lock: the page scrolls
// again once the last modal overlay is gone, whatever order they close in.
const meta: Meta = {
  title: 'Components/Drawer/Scroll lock',
  // One story's leftover lock must not reach the next.
  beforeEach: () => {
    document.body.style.overflow = ''
  },
}

export default meta
type Story = StoryObj

const bodyOverflow = () => document.body.style.overflow

// An overlay's lock is released in its effect cleanup, which can land just
// after its popup leaves the DOM: read body only once that has settled. A
// fixed wait is needed where the reading is a lock that must still hold: no
// event marks the moment a late restore would have landed.
const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 100))

const styles = css.create({
  // Taller than the viewport, so the page behind the overlays can scroll.
  filler: {height: '200vh'},
})

function Filler() {
  return (
    <html.div style={styles.filler}>
      <Text>Page content behind the overlays.</Text>
    </html.div>
  )
}

/**
 * A nav drawer whose item closes it and opens a Dialog in the same click. The
 * Drawer is still present (animating out) when the Dialog opens: that overlap
 * is what made the two locks restore out of order, so keep the exit animation.
 */
function HandOffToDialog() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setDrawerOpen(true)}>Open menu</Button>
      <Filler />
      <Drawer.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
        <Drawer.Portal>
          <Drawer.Header>
            <Drawer.Title>Menu</Drawer.Title>
          </Drawer.Header>
          <Drawer.Body>
            <Button
              onClick={() => {
                setDrawerOpen(false)
                setDialogOpen(true)
              }}
            >
              Add link
            </Button>
          </Drawer.Body>
        </Drawer.Portal>
      </Drawer.Root>
      <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <Dialog.Portal>
          <Dialog.Header>
            <Dialog.Title>New link</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>
            <Text>Paste a link.</Text>
          </Dialog.Body>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}

export const DrawerHandsOffToDialog: Story = {
  render: () => (
    <StrictMode>
      <HandOffToDialog />
    </StrictMode>
  ),
  play: async () => {
    const page = within(document.body)
    await expect(bodyOverflow()).toBe('')
    // Readings: Drawer open; Dialog open after the Drawer has gone; both gone.
    const readings: string[] = []
    await userEvent.click(page.getByRole('button', {name: 'Open menu'}))
    await page.findByRole('dialog', {name: 'Menu'})
    readings.push(bodyOverflow())
    await userEvent.click(page.getByRole('button', {name: 'Add link'}))
    await page.findByRole('dialog', {name: 'New link'})
    await waitFor(() => expect(page.queryByRole('dialog', {name: 'Menu'})).not.toBeInTheDocument())
    await settle()
    readings.push(bodyOverflow())
    await userEvent.keyboard('{Escape}')
    await waitFor(() =>
      expect(page.queryByRole('dialog', {name: 'New link'})).not.toBeInTheDocument(),
    )
    await waitFor(() => expect(bodyOverflow()).toBe(''))
    readings.push(bodyOverflow())
    await expect(readings).toEqual(['hidden', 'hidden', ''])
  },
}

/** A Dialog opened from inside a Drawer that stays open beneath it. */
function DialogOverDrawer() {
  return (
    <>
      <Filler />
      <Drawer.Root>
        <Drawer.Trigger>
          <Button>Open settings</Button>
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Header>
            <Drawer.Title>Settings</Drawer.Title>
            <Drawer.Close />
          </Drawer.Header>
          <Drawer.Body>
            <Dialog.Root>
              <Dialog.Trigger>
                <Button>Rename</Button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Header>
                  <Dialog.Title>Rename</Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                  <Text>Pick a new name.</Text>
                </Dialog.Body>
              </Dialog.Portal>
            </Dialog.Root>
          </Drawer.Body>
        </Drawer.Portal>
      </Drawer.Root>
    </>
  )
}

export const DialogOverOpenDrawer: Story = {
  render: () => <DialogOverDrawer />,
  play: async () => {
    const page = within(document.body)
    await expect(bodyOverflow()).toBe('')
    await userEvent.click(page.getByRole('button', {name: 'Open settings'}))
    await page.findByRole('dialog', {name: 'Settings'})
    await userEvent.click(page.getByRole('button', {name: 'Rename'}))
    await page.findByRole('dialog', {name: 'Rename'})
    await expect(bodyOverflow()).toBe('hidden')
    await userEvent.keyboard('{Escape}')
    await waitFor(() =>
      expect(page.queryByRole('dialog', {name: 'Rename'})).not.toBeInTheDocument(),
    )
    await settle()
    // The Drawer is still open, so the page stays locked.
    await expect(page.getByRole('dialog', {name: 'Settings'})).toBeInTheDocument()
    await expect(bodyOverflow()).toBe('hidden')
    await userEvent.keyboard('{Escape}')
    await waitFor(() =>
      expect(page.queryByRole('dialog', {name: 'Settings'})).not.toBeInTheDocument(),
    )
    await waitFor(() => expect(bodyOverflow()).toBe(''))
  },
}
