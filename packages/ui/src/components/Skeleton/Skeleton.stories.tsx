import type {Meta, StoryObj} from '@storybook/react'
import {expect} from 'storybook/test'
import {css, html} from 'react-strict-dom'
import {Skeleton} from './Skeleton'
import {onThemeSurface} from '../../docs/themedSurface'
import {spacing} from '@greenharness/greenrack-tokens/tokens/spacing.css'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'

const s = css.create({
  col: {display: 'flex', flexDirection: 'column', gap: spacing.md, maxWidth: sizes.gridColMd},
})

const meta: Meta<typeof Skeleton> = {
  title: 'Components/Skeleton',
  component: Skeleton,
  parameters: {a11y: {test: 'error'}},
  decorators: [onThemeSurface],
}
export default meta
type Story = StoryObj<typeof Skeleton>

export const Default: Story = {
  render: () => (
    <html.div style={s.col} data-testid="skeletons">
      <Skeleton lines={3} />
      <Skeleton shape="block" />
      <Skeleton shape="circle" />
    </html.div>
  ),
  play: async ({canvas}) => {
    const root = canvas.getByTestId('skeletons')
    // Every placeholder is hidden from the accessibility tree.
    await expect(root.querySelectorAll('[role]')).toHaveLength(0)
    await expect(root.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(0)
    await expect(canvas.queryByRole('status')).toBeNull()
    const visible = Array.from(root.children).filter(
      (el) => el.getAttribute('aria-hidden') !== 'true',
    )
    await expect(visible).toHaveLength(0)
  },
}

/** The last row is shorter, as a paragraph ends. */
export const Lines: Story = {
  args: {lines: 3},
  play: async ({canvasElement}) => {
    const rows = canvasElement.querySelectorAll('[aria-hidden="true"] > div')
    await expect(rows).toHaveLength(3)
    const widths = Array.from(rows).map((r) => r.getBoundingClientRect().width)
    await expect(widths[2]).toBeLessThan(widths[0])
  },
}
