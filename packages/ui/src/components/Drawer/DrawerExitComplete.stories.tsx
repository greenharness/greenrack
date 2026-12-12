import type {Meta, StoryObj} from '@storybook/react'
import {expect, userEvent, waitFor, within} from 'storybook/test'
import {useRef, useState} from 'react'
import {html} from 'react-strict-dom'
import {DURATION_MS} from '@greenharness/greenrack-tokens/keys'
import {Drawer} from './Drawer'
import {Button} from '../Button/Button'
import {Stack} from '../Stack/Stack'
import {Text} from '../Text/Text'

// Drawer.Root reports the end of its exit like Dialog.Root: once per finished
// exit, after focus is back, so an owner that unmounts on it keeps the focus
// hand-back.
const meta: Meta = {
  title: 'Components/Drawer/Exit complete',
  parameters: {layout: 'fullscreen'},
}

export default meta
type Story = StoryObj

interface OwnerProps {
  /** Put a "Close from owner" button in the panel: the owner sets `open` false itself. */
  outside: boolean
  modal: boolean
}

function ExitCompleteOwner({outside, modal}: OwnerProps) {
  const [mounted, setMounted] = useState(true)
  const [open, setOpen] = useState(false)
  const [exits, setExits] = useState(0)
  const [focusOnOpener, setFocusOnOpener] = useState('not yet')
  const [order, setOrder] = useState<string[]>([])
  const openerRef = useRef<HTMLButtonElement>(null)
  return (
    <Stack gap="sm">
      <html.button ref={openerRef} onClick={() => setOpen(true)}>
        Open filters
      </html.button>
      <Text>{`Mounted: ${mounted ? 'yes' : 'no'}`}</Text>
      <Text>{`Exits reported: ${exits}`}</Text>
      <Text>{`Focus on opener at notice: ${focusOnOpener}`}</Text>
      <Text>{`Order: ${order.join(', ')}`}</Text>
      {mounted && (
        <Drawer.Root
          open={open}
          modal={modal}
          onOpenChange={(next) => {
            setOpen(next)
            if (!next) setOrder((log) => [...log, 'onOpenChange(false)'])
          }}
          onExitComplete={() => {
            setFocusOnOpener(document.activeElement === openerRef.current ? 'yes' : 'no')
            setExits((count) => count + 1)
            setOrder((log) => [...log, 'onExitComplete'])
            setMounted(false)
          }}
        >
          <Drawer.Portal>
            <Drawer.Title>Filters</Drawer.Title>
            <Drawer.Body>
              {outside ? (
                <Button onClick={() => setOpen(false)}>Close from owner</Button>
              ) : (
                <Button>Inside</Button>
              )}
            </Drawer.Body>
          </Drawer.Portal>
        </Drawer.Root>
      )}
    </Stack>
  )
}

/** An owner that unmounts on the notice after an outside close still gets focus back. */
export const UnmountOnExitCompleteOutside: Story = {
  render: () => <ExitCompleteOwner outside modal={false} />,
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(canvas.getByRole('dialog')).toBeInTheDocument())
    await userEvent.click(canvas.getByRole('button', {name: 'Close from owner'}))
    await waitFor(() => expect(canvas.getByText('Mounted: no')).toBeInTheDocument())
    await expect(canvas.getByText('Exits reported: 1')).toBeInTheDocument()
    await expect(canvas.getByText('Focus on opener at notice: yes')).toBeInTheDocument()
    await expect(canvas.getByText('Order: onExitComplete')).toBeInTheDocument()
  },
}

/** Escape reports `onOpenChange(false)` first, then the notice, and focus is on the opener. */
export const UnmountOnExitCompleteEscape: Story = {
  render: () => <ExitCompleteOwner outside={false} modal={false} />,
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(canvas.getByRole('dialog')).toBeInTheDocument())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(canvas.getByText('Mounted: no')).toBeInTheDocument())
    await expect(canvas.getByText('Exits reported: 1')).toBeInTheDocument()
    await expect(canvas.getByText('Focus on opener at notice: yes')).toBeInTheDocument()
    await expect(canvas.getByText('Order: onOpenChange(false), onExitComplete')).toBeInTheDocument()
  },
}

/** A modal drawer reports its exit too (focus is back on the opener by then). */
export const ModalReportsExitOnEscape: Story = {
  render: () => <ExitCompleteOwner outside={false} modal />,
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(canvas.getByText('Mounted: no')).toBeInTheDocument())
    await expect(canvas.getByText('Exits reported: 1')).toBeInTheDocument()
    await expect(canvas.getByText('Focus on opener at notice: yes')).toBeInTheDocument()
    await expect(canvas.getByText('Order: onOpenChange(false), onExitComplete')).toBeInTheDocument()
  },
}

function ReopenMidExitDemo() {
  const [open, setOpen] = useState(true)
  const [exits, setExits] = useState(0)
  return (
    <Stack gap="sm">
      <Button onClick={() => setOpen(false)}>Close it</Button>
      <Button onClick={() => setOpen(true)}>Reopen it</Button>
      <Text>{`Exits reported: ${exits}`}</Text>
      <Drawer.Root
        open={open}
        modal={false}
        onOpenChange={setOpen}
        closeAnimationDuration="slow"
        onExitComplete={() => setExits((count) => count + 1)}
      >
        <Drawer.Portal>
          <Drawer.Title>Reopened</Drawer.Title>
          <Drawer.Body>
            <Text>Body</Text>
          </Drawer.Body>
        </Drawer.Portal>
      </Drawer.Root>
    </Stack>
  )
}

/** A reopen during the exit cancels it: no notice, then one after a full close. */
export const ReopenMidExitReportsNothing: Story = {
  render: () => <ReopenMidExitDemo />,
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await waitFor(() => expect(canvas.getByRole('dialog')).toBeInTheDocument())
    await userEvent.click(canvas.getByRole('button', {name: 'Close it'}))
    await userEvent.click(canvas.getByRole('button', {name: 'Reopen it'}))
    // Past the slow exit timer the reopen cancelled.
    await new Promise((resolve) => setTimeout(resolve, DURATION_MS.slow * 2))
    await expect(canvas.getByText('Exits reported: 0')).toBeInTheDocument()
    await expect(canvas.getByRole('dialog')).toBeInTheDocument()
    await userEvent.click(canvas.getByRole('button', {name: 'Close it'}))
    await waitFor(() => expect(canvas.getByText('Exits reported: 1')).toBeInTheDocument())
  },
}
