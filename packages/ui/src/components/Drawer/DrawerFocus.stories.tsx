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

function TwoControls({modal}: {modal: boolean}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open filters</Button>
      <Button>Behind the drawer</Button>
      <Drawer.Root open={open} onOpenChange={setOpen} modal={modal}>
        <Drawer.Portal>
          <Drawer.Title>Filters</Drawer.Title>
          <Drawer.Body>
            <Button>First</Button>
            <Button>Last</Button>
          </Drawer.Body>
        </Drawer.Portal>
      </Drawer.Root>
    </>
  )
}

/** Tab past the last control of a modal drawer wraps to the first; Shift+Tab wraps back. */
export const ModalTabWrapsInsidePanel: Story = {
  render: () => <TwoControls modal />,
  play: async ({canvasElement}) => {
    await userEvent.click(within(canvasElement).getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(getPanel()).not.toBeNull())
    const panel = within(getPanel()!)
    await waitFor(() =>
      expect(document.activeElement).toBe(panel.getByRole('button', {name: 'First'})),
    )
    await userEvent.tab()
    expect(document.activeElement).toBe(panel.getByRole('button', {name: 'Last'}))
    await userEvent.tab()
    expect(getPanel()!.contains(document.activeElement)).toBe(true)
    expect(document.activeElement).toBe(panel.getByRole('button', {name: 'First'}))
    await userEvent.tab({shift: true})
    expect(document.activeElement).toBe(panel.getByRole('button', {name: 'Last'}))
  },
}

/** A non-modal drawer is a pane beside the page: Tab may leave it. */
export const NonModalTabLeavesPanel: Story = {
  render: () => <TwoControls modal={false} />,
  play: async ({canvasElement}) => {
    await userEvent.click(within(canvasElement).getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(getPanel()).not.toBeNull())
    const panel = within(getPanel()!)
    panel.getByRole('button', {name: 'Last'}).focus()
    await userEvent.tab()
    expect(getPanel()!.contains(document.activeElement)).toBe(false)
  },
}

/** Focus lost on body with the drawer open: Tab enters at the first control, Shift+Tab at the last. */
export const ModalTabFromBodyEntersPanel: Story = {
  render: () => <TwoControls modal />,
  play: async ({canvasElement}) => {
    await userEvent.click(within(canvasElement).getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(getPanel()).not.toBeNull())
    const panel = within(getPanel()!)
    await waitFor(() => expect(getPanel()!.contains(document.activeElement)).toBe(true))
    ;(document.activeElement as HTMLElement).blur()
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(panel.getByRole('button', {name: 'First'}))
    ;(document.activeElement as HTMLElement).blur()
    await userEvent.tab({shift: true})
    expect(document.activeElement).toBe(panel.getByRole('button', {name: 'Last'}))
  },
}

/** A snap drawer's grabber is in the cycle: Shift+Tab from it wraps to the last control. */
export const ModalSnapShiftTabFromGrabberStaysInside: Story = {
  render: () => <Owner withButton snap />,
  play: async ({canvasElement}) => {
    await userEvent.click(within(canvasElement).getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(getPanel()).not.toBeNull())
    const panel = within(getPanel()!)
    await waitFor(() =>
      expect(document.activeElement).toBe(panel.getByRole('button', {name: 'Inside'})),
    )
    const grabber = getPanel()!.querySelector<HTMLElement>('[data-drawer-grabber]')!
    grabber.focus()
    await userEvent.tab({shift: true})
    expect(document.activeElement).toBe(panel.getByRole('button', {name: 'Inside'}))
  },
}

/** With nothing tabbable inside, Tab keeps focus on the panel. */
export const ModalEmptyPanelKeepsFocus: Story = {
  render: () => <Owner withButton={false} />,
  play: async ({canvasElement}) => {
    await userEvent.click(within(canvasElement).getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(document.activeElement).toBe(getPanel()))
    await userEvent.tab()
    expect(document.activeElement).toBe(getPanel())
  },
}

/** Focus outside the panel (a portalled layer, a page control) is not pulled into the modal. */
export const ModalTabFromOutsideIsNotHijacked: Story = {
  render: () => <TwoControls modal />,
  play: async ({canvasElement}) => {
    await userEvent.click(within(canvasElement).getByRole('button', {name: 'Open filters'}))
    await waitFor(() => expect(getPanel()).not.toBeNull())
    const behind = within(canvasElement).getByRole('button', {name: 'Behind the drawer'})
    behind.focus()
    expect(document.activeElement).toBe(behind)
    const seen = new Promise<boolean>((resolve) => {
      document.addEventListener('keydown', (e) => resolve(e.defaultPrevented), {once: true})
    })
    await userEvent.keyboard('{Tab}')
    // The trap did not call preventDefault for a Tab that started outside the panel.
    expect(await seen).toBe(false)
  },
}
