import type {Meta, StoryObj} from '@storybook/react'
import {css, html} from 'react-strict-dom'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'
import {expect} from 'storybook/test'
import {OrderedList, type OrderedListVariant} from './OrderedList'
import {setViewport} from '../Drawer/touchInput'
import {onThemeSurface} from '../../docs/themedSurface'

const meta: Meta = {
  title: 'Components/OrderedList',
  parameters: {a11y: {test: 'error'}},
  decorators: [onThemeSurface],
}

export default meta
type Story = StoryObj

// The text a screen reader reads for an item: its content without the
// aria-hidden nodes.
function spokenText(item: HTMLElement): string {
  const copy = item.cloneNode(true) as HTMLElement
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove()
  return (copy.textContent ?? '').trim()
}

// The numbers are aria-hidden on purpose, so no role query reaches them: they
// are found by structure, the first cell of each item.
function markers(list: HTMLElement): HTMLElement[] {
  return [...list.querySelectorAll<HTMLElement>('li > div:first-child > [aria-hidden="true"]')]
}

const steps = [
  'Open Settings, then Security.',
  'Choose Install a certificate.',
  'Pick the file you downloaded.',
]

export const Default: Story = {
  render: () => (
    <OrderedList.Root>
      {steps.map((step) => (
        <OrderedList.Item key={step}>{step}</OrderedList.Item>
      ))}
    </OrderedList.Root>
  ),
  play: async ({canvas}) => {
    const list = canvas.getByRole('list')
    const items = canvas.getAllByRole('listitem')
    await expect(items).toHaveLength(3)
    await expect(markers(list).map((m) => m.textContent)).toEqual(['1.', '2.', '3.'])
    // each item reads as its text alone: the list announces the position
    await expect(items.map(spokenText)).toEqual(steps)
  },
}

// false, null and bare text are skipped; numbering starts at `start`; an Item
// wrapped in another component still reads its number.
function Wrapped({children}: {children: string}) {
  return <OrderedList.Item>{children}</OrderedList.Item>
}

export const StartAndSkips: Story = {
  render: () => (
    <OrderedList.Root start={4}>
      <OrderedList.Item>Fourth</OrderedList.Item>
      {false}
      {null}
      stray text
      <Wrapped>Fifth</Wrapped>
      <OrderedList.Item>
        Sixth, with <html.strong>markup</html.strong>
      </OrderedList.Item>
    </OrderedList.Root>
  ),
  play: async ({canvas}) => {
    const list = canvas.getByRole('list')
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await expect(markers(list).map((m) => m.textContent)).toEqual(['4.', '5.', '6.'])
    await expect(spokenText(canvas.getAllByRole('listitem')[2])).toBe('Sixth, with markup')
    await expect(list).not.toHaveTextContent('stray text')
  },
}

// A wizard's step list marks the current step.
export const CurrentStep: Story = {
  render: () => (
    <OrderedList.Root>
      <OrderedList.Item>Download</OrderedList.Item>
      <OrderedList.Item aria-current="step">Install</OrderedList.Item>
      <OrderedList.Item>Trust</OrderedList.Item>
    </OrderedList.Root>
  ),
  play: async ({canvas}) => {
    const items = canvas.getAllByRole('listitem')
    await expect(items[1]).toHaveAttribute('aria-current', 'step')
    await expect(items[0]).not.toHaveAttribute('aria-current')
  },
}

// Two-digit numbers: the number cells keep one width, so 9. and 10. end on
// the same edge, and "10." fits its cell at both sizes, also at 200% text.
function NineToEleven({variant}: {variant: OrderedListVariant}) {
  return (
    <OrderedList.Root start={9} variant={variant}>
      <OrderedList.Item>Ninth step</OrderedList.Item>
      <OrderedList.Item>Tenth step</OrderedList.Item>
      <OrderedList.Item>Eleventh step</OrderedList.Item>
    </OrderedList.Root>
  )
}

export const TwoDigitNumbers: Story = {
  render: () => (
    <html.div>
      <NineToEleven variant="bodyMd" />
      <NineToEleven variant="bodySm" />
    </html.div>
  ),
  play: async ({canvas}) => {
    const root = document.documentElement
    try {
      for (const textSize of ['', '200%']) {
        root.style.fontSize = textSize
        for (const list of canvas.getAllByRole('list')) {
          const marks = markers(list)
          await expect(marks.map((m) => m.textContent)).toEqual(['9.', '10.', '11.'])
          const cells = marks.map((m) => m.parentElement as HTMLElement)
          const widths = cells.map((c) => c.offsetWidth)
          await expect(new Set(widths).size).toBe(1)
          const ends = marks.map((m) => Math.round(m.getBoundingClientRect().right))
          await expect(new Set(ends).size).toBe(1)
          const ten = marks[1]
          await expect(ten.scrollWidth).toBeLessThanOrEqual(ten.clientWidth)
        }
      }
    } finally {
      root.style.fontSize = ''
    }
  },
}

const longWord = 'x'.repeat(60)

const phone = css.create({
  // at most a small phone column, so the item wraps at any window width
  column: {maxWidth: sizes.pageXs},
})

// A phone's width: the vitest browser project ignores the viewport parameter,
// so the play test sets the window itself (a no-op in the dev Storybook, where
// the column's maxWidth still makes the item wrap).
export const LongWordAtPhoneWidth: Story = {
  beforeEach: async () => {
    await setViewport(390, 844)
    return () => setViewport(1280, 800)
  },
  render: () => (
    <html.div style={phone.column}>
      <OrderedList.Root>
        <OrderedList.Item>Short first step</OrderedList.Item>
        <OrderedList.Item>
          Paste {longWord} into the field, then tap Continue to finish the setup on this device.
        </OrderedList.Item>
      </OrderedList.Root>
    </html.div>
  ),
  play: async ({canvas}) => {
    const list = canvas.getByRole('list')
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth)
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    )
    const item = canvas.getAllByRole('listitem')[1]
    const content = item.lastElementChild as HTMLElement
    const left = content.getBoundingClientRect().left
    const range = document.createRange()
    range.selectNodeContents(content)
    const lines = [...range.getClientRects()]
    // it wraps, and every line starts at the content cell, not under the number
    await expect(new Set(lines.map((r) => Math.round(r.top))).size).toBeGreaterThan(1)
    for (const line of lines) await expect(line.left).toBeGreaterThanOrEqual(left - 0.5)
  },
}
