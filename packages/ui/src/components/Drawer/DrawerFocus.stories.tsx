import {useEffect, useRef, useState} from 'react'
import type {Meta, StoryObj} from '@storybook/react'
import {expect, userEvent, waitFor, within} from 'storybook/test'
import {Drawer} from './Drawer'
import {Button} from '../Button/Button'

const meta: Meta = {
  title: 'Components/Drawer/Modal focus',
  parameters: {layout: 'fullscreen'},
}

export default meta
type Story = StoryObj

const getPanel = () => document.querySelector<HTMLElement>('[data-drawer-viewport] [role="dialog"]')

function Owner({withButton, snap}: {withButton: boolean; snap?: boolean}) {
  const [open, setOpen] = useState(false)
  const content = (
    <Drawer.Portal>
      <Drawer.Title>Filters</Drawer.Title>
      <Drawer.Body>{withButton ? <Button>Inside</Button> : 'Nothing to press'}</Drawer.Body>
    </Drawer.Portal>
  )
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open filters</Button>
      {snap ? (
        <Drawer.Root
          anchor="bottom"
          snapPoints={['medium', 'large']}
          open={open}
          onOpenChange={setOpen}
        >
          {content}
        </Drawer.Root>
      ) : (
        <Drawer.Root open={open} onOpenChange={setOpen}>
          {content}
        </Drawer.Root>
      )}
    </>
  )
}

/** Opening a modal drawer puts focus on its first focusable element; Escape gives it back. */
export const ModalFocusesFirstControlAndReturns: Story = {
  render: () => <Owner withButton />,
  play: async ({canvasElement}) => {
    const opener = within(canvasElement).getByRole('button', {name: 'Open filters'})
    await userEvent.click(opener)
    await waitFor(() => expect(getPanel()).not.toBeNull())
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(getPanel()!).getByRole('button', {name: 'Inside'}),
      ),
    )
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(getPanel()).toBeNull())
    expect(document.activeElement).toBe(opener)
  },
}

/** With nothing focusable inside, focus lands on the dialog panel itself. */
export const ModalFocusesPanelWhenNothingFocusable: Story = {
  render: () => <Owner withButton={false} />,
  play: async ({canvasElement}) => {
    await userEvent.click(within(canvasElement).getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(getPanel()).not.toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(getPanel()))
  },
}

/** A snap drawer's grabber leads the DOM: focus goes to the content, not the grabber. */
export const ModalSnapFocusSkipsGrabber: Story = {
  render: () => <Owner withButton snap />,
  play: async ({canvasElement}) => {
    await userEvent.click(within(canvasElement).getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(getPanel()).not.toBeNull())
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(getPanel()!).getByRole('button', {name: 'Inside'}),
      ),
    )
  },
}

function SelfFocusing() {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  return <Button ref={ref}>Chosen by the host</Button>
}

/** A control that takes focus on mount keeps it: the drawer does not move focus again. */
export const ModalKeepsFocusAHostPlaced: Story = {
  render: () => {
    function Host() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open filters</Button>
          <Drawer.Root open={open} onOpenChange={setOpen}>
            <Drawer.Portal>
              <Drawer.Header>
                <Drawer.Title>Filters</Drawer.Title>
                <Drawer.Close aria-label="Close" />
              </Drawer.Header>
              <Drawer.Body>{open && <SelfFocusing />}</Drawer.Body>
            </Drawer.Portal>
          </Drawer.Root>
        </>
      )
    }
    return <Host />
  },
  play: async ({canvasElement}) => {
    await userEvent.click(within(canvasElement).getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(getPanel()).not.toBeNull())
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(document.activeElement).toBe(
      within(getPanel()!).getByRole('button', {name: 'Chosen by the host'}),
    )
  },
}
