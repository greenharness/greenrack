import {type ReactNode, useState} from 'react'
import type {Meta, StoryObj} from '@storybook/react'
import {expect, waitFor, within} from 'storybook/test'
import {css, html} from 'react-strict-dom'
import {Tooltip} from './Tooltip'
import {Badge} from '../Badge/Badge'
import {Button} from '../Button/Button'
import {Dialog} from '../Dialog/Dialog'
import {Popover} from '../Popover/Popover'
import {spacing} from '@greenharness/greenrack-tokens/tokens/spacing.css'
import {DURATION_MS, SIZES_PX, SPACING_PX} from '@greenharness/greenrack-tokens/keys'

const meta: Meta = {
  title: 'Components/Tooltip',
  argTypes: {
    content: {
      control: 'text',
      description: 'Text content displayed inside the tooltip',
    },
    placement: {
      control: 'select',
      options: ['top', 'bottom', 'left', 'right'],
      description: 'Preferred placement of the tooltip relative to the trigger',
    },
    delay: {
      control: 'number',
      description: 'Delay in milliseconds before the tooltip appears on hover',
    },
  },
}

export default meta
type Story = StoryObj

// The popup is portalled into the ThemeProvider mount: look for it in the page.
const page = () => within(document.body)

const centerStyles = css.create({
  center: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxxl,
    gap: spacing.lg,
  },
})

export const Default: Story = {
  render: () => (
    <html.div style={centerStyles.center}>
      <Tooltip.Root content="This is a tooltip" delay={0}>
        <Tooltip.Trigger>
          <Badge>Hover me</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
    </html.div>
  ),
  play: async ({canvas, userEvent}) => {
    const trigger = canvas.getByText('Hover me')

    // Tooltip not visible initially
    await expect(page().queryByRole('tooltip')).not.toBeInTheDocument()

    // Hover to show
    await userEvent.hover(trigger)
    const tooltip = await page().findByRole('tooltip')
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(tooltip).toHaveTextContent('This is a tooltip')
    // portalled: not inside Root's wrapper, the box around Trigger
    await expect(trigger.parentElement!.parentElement!.contains(tooltip)).toBe(false)
    // a Badge takes no focus, so nothing is described by the tooltip
    await expect(document.querySelector(`[aria-describedby~="${tooltip.id}"]`)).toBeNull()
    // a short text stays on one line
    await expect(tooltip.getBoundingClientRect().height).toBeLessThan(
      2 * parseFloat(getComputedStyle(tooltip).lineHeight),
    )

    // Unhover to hide
    await userEvent.unhover(trigger)
    await expect(page().queryByRole('tooltip')).not.toBeInTheDocument()
  },
}

export const Placements: Story = {
  render: () => (
    <html.div style={centerStyles.center}>
      <Tooltip.Root content="Top tooltip" placement="top">
        <Tooltip.Trigger>
          <Badge>Top</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
      <Tooltip.Root content="Bottom tooltip" placement="bottom">
        <Tooltip.Trigger>
          <Badge>Bottom</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
      <Tooltip.Root content="Left tooltip" placement="left">
        <Tooltip.Trigger>
          <Badge>Left</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
      <Tooltip.Root content="Right tooltip" placement="right">
        <Tooltip.Trigger>
          <Badge>Right</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
    </html.div>
  ),
  // Each placement by the popup's rect against its trigger's, a spacing.xs gap apart
  // (on the opposite side when the requested one has no room).
  play: async ({canvas, userEvent}) => {
    for (const side of ['Top', 'Bottom', 'Left', 'Right'] as const) {
      const trigger = canvas.getByText(side)
      await userEvent.hover(trigger)
      const tooltip = await page().findByRole('tooltip', {}, {timeout: 2000})
      await waitFor(() => expect(tooltip).toBeVisible())
      // the anchor is Root's wrapper, the box around Trigger
      const anchorBox = trigger.parentElement!.parentElement!.getBoundingClientRect()
      const popupBox = tooltip.getBoundingClientRect()
      const gaps = {
        Top: anchorBox.top - popupBox.bottom,
        Bottom: popupBox.top - anchorBox.bottom,
        Left: anchorBox.left - popupBox.right,
        Right: popupBox.left - anchorBox.right,
      }
      // On the requested side when it has room, else flipped to its opposite.
      const room = SPACING_PX.xs * 2
      const viewport = document.documentElement
      const fits = {
        Top: anchorBox.top - room - popupBox.height >= 0,
        Bottom: anchorBox.bottom + room + popupBox.height <= viewport.clientHeight,
        Left: anchorBox.left - room - popupBox.width >= 0,
        Right: anchorBox.right + room + popupBox.width <= viewport.clientWidth,
      }
      const opposite = {Top: 'Bottom', Bottom: 'Top', Left: 'Right', Right: 'Left'} as const
      const expected = fits[side] ? side : opposite[side]
      await expect(Math.round(gaps[expected])).toBe(SPACING_PX.xs)
      await userEvent.unhover(trigger)
      await waitFor(() => expect(page().queryByRole('tooltip')).not.toBeInTheDocument())
    }
  },
}

export const WithBadge: Story = {
  render: () => (
    <html.div style={centerStyles.center}>
      <Tooltip.Root content="Security score: A+" delay={0}>
        <Tooltip.Trigger>
          <Badge variant="success">Secure</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
      <Tooltip.Root content="Certificate expires in 3 days" delay={0}>
        <Tooltip.Trigger>
          <Badge variant="warning">Expiring</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
      <Tooltip.Root content="Certificate has expired" delay={0}>
        <Tooltip.Trigger>
          <Badge variant="error">Expired</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
    </html.div>
  ),
  play: async ({canvas, userEvent}) => {
    // Hover first badge
    await userEvent.hover(canvas.getByText('Secure'))
    await expect(await page().findByRole('tooltip')).toHaveTextContent('Security score: A+')
    await userEvent.unhover(canvas.getByText('Secure'))

    // Hover second badge
    await userEvent.hover(canvas.getByText('Expiring'))
    await expect(await page().findByRole('tooltip')).toHaveTextContent(
      'Certificate expires in 3 days',
    )
    await userEvent.unhover(canvas.getByText('Expiring'))
  },
}

export const CustomDelay: Story = {
  render: () => (
    <html.div style={centerStyles.center}>
      <Tooltip.Root content="Instant tooltip" delay={0}>
        <Tooltip.Trigger>
          <Badge variant="info">No delay</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
      <Tooltip.Root content="Slow tooltip" delay={800}>
        <Tooltip.Trigger>
          <Badge variant="info">800ms delay</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
    </html.div>
  ),
}

const UNBROKEN =
  'registry.example.com/platform/very-long-image-name-without-any-break-' + 'x'.repeat(120)

/** A text wider than the screen, even with no break opportunity, wraps inside the popup. */
export const WrapsWiderThanScreen: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <html.div style={centerStyles.center}>
      <Tooltip.Root content={UNBROKEN} delay={0}>
        <Tooltip.Trigger>
          <Badge>Image</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
    </html.div>
  ),
  play: async ({canvas, userEvent}) => {
    await userEvent.hover(canvas.getByText('Image'))
    const tooltip = await page().findByRole('tooltip')
    await waitFor(() => expect(tooltip).toBeVisible())
    const rect = tooltip.getBoundingClientRect()
    await expect(rect.left).toBeGreaterThanOrEqual(0)
    await expect(rect.right).toBeLessThanOrEqual(document.documentElement.clientWidth)
    await expect(tooltip.scrollWidth).toBeLessThanOrEqual(tooltip.clientWidth)
  },
}

function HintedButton({children = <Button>Hinted</Button>}: {children?: ReactNode}) {
  return (
    <Tooltip.Root content="Hinted tooltip" delay={0}>
      <Tooltip.Trigger>{children}</Tooltip.Trigger>
    </Tooltip.Root>
  )
}

/** A Dialog whose first control is not the tooltip's, so opening it focuses no tooltip. */
function InDialog({children}: {children: ReactNode}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger>
        <Button>Open dialog</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Header>
          <Dialog.Title>Settings</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <Button>First</Button>
          {children}
        </Dialog.Body>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

const tooltipShown = async () => {
  const tooltip = await page().findByRole('tooltip')
  await waitFor(() => expect(tooltip).toBeVisible())
  return tooltip
}
const noTooltip = () => expect(page().queryByRole('tooltip')).not.toBeInTheDocument()
// Longer than a Dialog's or Popover's close animation: a layer that wrongly
// started closing is gone by then.
const settle = () => new Promise((resolve) => setTimeout(resolve, DURATION_MS.slow * 2))

export const EscapeDismisses: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <html.div style={centerStyles.center}>
      <HintedButton />
    </html.div>
  ),
  play: async ({canvas, userEvent}) => {
    const button = canvas.getByRole('button', {name: 'Hinted'})
    await userEvent.tab()
    await expect(button).toHaveFocus()
    const tooltip = await tooltipShown()
    // the focused control carries the description, no box around it
    await expect(button).toHaveAccessibleDescription('Hinted tooltip')
    await expect(button.getAttribute('aria-describedby')).toBe(tooltip.id)
    await expect(button.parentElement!.closest('[aria-describedby]')).toBeNull()
    await userEvent.keyboard('{Escape}')
    await noTooltip()
    await expect(button).toHaveFocus()
    await expect(button).not.toHaveAttribute('aria-describedby')

    button.blur()
    button.focus()
    await tooltipShown()
  },
}

/** A click changes the control's own description from state above the Trigger. */
function OwnDescription() {
  const [changed, setChanged] = useState(false)
  return (
    <html.div style={centerStyles.center}>
      <Tooltip.Root content="Hinted tooltip" delay={0}>
        <Tooltip.Trigger>
          <html.button
            type="button"
            aria-describedby={changed ? 'own-after' : 'own-before'}
            onClick={() => setChanged(true)}
          >
            Described
          </html.button>
        </Tooltip.Trigger>
      </Tooltip.Root>
      <html.span id="own-before">Own before</html.span>
      <html.span id="own-after">Own after</html.span>
    </html.div>
  )
}

export const KeepsOwnDescription: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <OwnDescription />,
  play: async ({canvas, userEvent}) => {
    const button = canvas.getByRole('button', {name: 'Described'})
    await userEvent.tab()
    await tooltipShown()
    await expect(button).toHaveAccessibleDescription('Own before Hinted tooltip')

    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(button).toHaveAccessibleDescription('Own after Hinted tooltip'))

    await userEvent.keyboard('{Escape}')
    await noTooltip()
    await expect(button.getAttribute('aria-describedby')).toBe('own-after')
  },
}

export const EscapeHovered: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <InDialog>
      <HintedButton />
    </InDialog>
  ),
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Open dialog'}))
    const first = page().getByRole('button', {name: 'First'})
    await waitFor(() => expect(first).toHaveFocus())
    await userEvent.hover(page().getByRole('button', {name: 'Hinted'}))
    await tooltipShown()
    await userEvent.keyboard('{Escape}')
    await noTooltip()
    await expect(first).toHaveFocus()
    await settle()
    await expect(page().getByRole('dialog')).toBeInTheDocument()
  },
}

export const EscapeInDialog: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <InDialog>
      <HintedButton />
    </InDialog>
  ),
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Open dialog'}))
    await waitFor(() => expect(page().getByRole('button', {name: 'First'})).toHaveFocus())
    const button = page().getByRole('button', {name: 'Hinted'})
    button.focus()
    await tooltipShown()

    // `window` hears the key after every `document` listener.
    let prevented: boolean | undefined
    window.addEventListener('keydown', (e) => (prevented = e.defaultPrevented), {once: true})
    await userEvent.keyboard('{Escape}')
    await expect(prevented).toBe(true)
    await noTooltip()
    await expect(button).toHaveFocus()
    await settle()
    await expect(page().getByRole('dialog')).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(page().queryByRole('dialog')).not.toBeInTheDocument())
  },
}

export const EscapeInPopover: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <html.div style={centerStyles.center}>
      <Popover.Root>
        <Popover.Trigger>Style</Popover.Trigger>
        <Popover.Popup label="Style">
          <Button>First</Button>
          <HintedButton />
        </Popover.Popup>
      </Popover.Root>
    </html.div>
  ),
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Style'}))
    await waitFor(() => expect(page().getByRole('button', {name: 'First'})).toHaveFocus())
    const button = page().getByRole('button', {name: 'Hinted'})
    button.focus()
    await tooltipShown()
    await userEvent.keyboard('{Escape}')
    await noTooltip()
    await expect(button).toHaveFocus()
    await settle()
    await expect(page().getByRole('dialog')).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(page().queryByRole('dialog')).not.toBeInTheDocument())
  },
}

/** A layer opened while a tooltip is already shown is the innermost one. */
export const EscapeNewerLayer: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <html.div style={centerStyles.center}>
      <HintedButton />
      <Popover.Root>
        <Popover.Trigger>Style</Popover.Trigger>
        <Popover.Popup label="Style">
          <Button>Inside</Button>
        </Popover.Popup>
      </Popover.Root>
    </html.div>
  ),
  play: async ({canvas, userEvent}) => {
    await userEvent.hover(canvas.getByRole('button', {name: 'Hinted'}))
    await tooltipShown()
    // A scripted click: the pointer stays on the tooltip's trigger.
    canvas.getByRole('button', {name: 'Style'}).click()
    await waitFor(() => expect(page().getByRole('button', {name: 'Inside'})).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(page().queryByRole('dialog')).not.toBeInTheDocument())
    await expect(page().getByRole('tooltip')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await noTooltip()
  },
}

export const EscapeOffScreen: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <InDialog>
      <html.div role="group" aria-label="Movable">
        <HintedButton />
      </html.div>
    </InDialog>
  ),
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Open dialog'}))
    await waitFor(() => expect(page().getByRole('button', {name: 'First'})).toHaveFocus())
    const button = page().getByRole('button', {name: 'Hinted'})
    button.focus()
    const tooltip = await tooltipShown()

    // Pushed out of the viewport; `resize` re-measures.
    page().getByRole('group', {name: 'Movable'}).style.transform = 'translateX(-5000px)'
    window.dispatchEvent(new Event('resize'))
    await waitFor(() => expect(tooltip).not.toBeVisible())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(page().queryByRole('dialog')).not.toBeInTheDocument())
  },
}

export const EscapeAlreadyHandled: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <InDialog>
      <HintedButton>
        <html.button
          type="button"
          onKeyDown={(e) => {
            // The strict-dom event type leaves `preventDefault` out; the DOM event has it.
            if (e.key === 'Escape') (e as unknown as KeyboardEvent).preventDefault()
          }}
        >
          Hinted
        </html.button>
      </HintedButton>
    </InDialog>
  ),
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Open dialog'}))
    await waitFor(() => expect(page().getByRole('button', {name: 'First'})).toHaveFocus())
    page().getByRole('button', {name: 'Hinted'}).focus()
    await tooltipShown()
    await userEvent.keyboard('{Escape}')
    await settle()
    await expect(page().getByRole('tooltip')).toBeVisible()
    await expect(page().getByRole('dialog')).toBeInTheDocument()
  },
}

const SENTENCE =
  'This certificate is renewed automatically thirty days before it expires, and the team is told by mail when a renewal fails so someone can act in time.'

/** A long text wraps at a readable width on a wide screen, and stays inside a narrow one. */
export const WrapsAtReadableWidth: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <html.div style={centerStyles.center}>
      <Tooltip.Root content={SENTENCE} delay={0}>
        <Tooltip.Trigger>
          <Badge>Renewal</Badge>
        </Tooltip.Trigger>
      </Tooltip.Root>
    </html.div>
  ),
  play: async ({canvas, userEvent}) => {
    const {page: browser} = await import('vitest/browser')
    const before = {width: window.innerWidth, height: window.innerHeight}
    const trigger = canvas.getByText('Renewal')
    const show = async () => {
      await userEvent.hover(trigger)
      const tooltip = await page().findByRole('tooltip')
      await waitFor(() => expect(tooltip).toBeVisible())
      return tooltip
    }
    try {
      await browser.viewport(1440, 900)
      await waitFor(() => expect(window.innerWidth).toBe(1440))
      const wide = await show()
      await expect(wide.getBoundingClientRect().width).toBe(SIZES_PX.popupMaxW)
      await expect(wide.getBoundingClientRect().height).toBeGreaterThan(
        2 * parseFloat(getComputedStyle(wide).lineHeight),
      )
      await userEvent.unhover(trigger)
      await waitFor(() => expect(page().queryByRole('tooltip')).not.toBeInTheDocument())

      // narrower than popupMaxW, so the viewport cap is what holds it
      await browser.viewport(240, 640)
      await waitFor(() => expect(window.innerWidth).toBe(240))
      const rect = (await show()).getBoundingClientRect()
      await expect(rect.left).toBeGreaterThanOrEqual(0)
      await expect(rect.right).toBeLessThanOrEqual(document.documentElement.clientWidth)
      await userEvent.unhover(trigger)
    } finally {
      await browser.viewport(before.width, before.height)
    }
  },
}
