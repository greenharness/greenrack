import type {Meta, StoryObj} from '@storybook/react'
import {html} from 'react-strict-dom'
import {expect} from 'storybook/test'
import {Text} from './Text'
import {Input} from '../Input/Input'
import {onThemeSurface} from '../../docs/themedSurface'

const meta: Meta = {
  title: 'Components/Text',
  parameters: {a11y: {test: 'error'}},
  decorators: [onThemeSurface],
}

export default meta
type Story = StoryObj

// A step number is redundant only where the list already announces the
// position: inside role="list", the screen reader says "1 of 2" itself.
export const HiddenStepNumber: Story = {
  render: () => (
    <html.ol role="list">
      <html.li role="listitem">
        <Text aria-hidden>1.</Text> <Text>Open Settings</Text>
      </html.li>
      <html.li role="listitem">
        <Text aria-hidden>2.</Text> <Text>Tap Security</Text>
      </html.li>
    </html.ol>
  ),
  play: async ({canvas}) => {
    expect(canvas.getByText('1.')).toHaveAttribute('aria-hidden', 'true')
    expect(canvas.getByText('2.')).toHaveAttribute('aria-hidden', 'true')
    expect(canvas.getByText('Open Settings')).not.toHaveAttribute('aria-hidden')
  },
}

// The hint is plain Text with an id; the control it describes names it.
export const DescribesAControl: Story = {
  render: () => (
    <html.div>
      <Input aria-label="Email" aria-describedby="email-hint" />
      <Text id="email-hint" variant="bodySm" color="muted">
        We never share your email.
      </Text>
    </html.div>
  ),
  play: async ({canvas}) => {
    expect(canvas.getByText('We never share your email.')).toHaveAttribute('id', 'email-hint')
    expect(canvas.getByRole('textbox', {name: 'Email'})).toHaveAccessibleDescription(
      'We never share your email.',
    )
  },
}

// Forwarding reaches the p and div branches too, not only the default span.
export const ForwardsOnEveryElement: Story = {
  render: () => (
    <html.div>
      <Text as="p" aria-hidden>
        Paragraph
      </Text>
      <Text as="div" aria-hidden>
        Block
      </Text>
    </html.div>
  ),
  play: async ({canvas}) => {
    const paragraph = canvas.getByText('Paragraph')
    expect(paragraph.tagName).toBe('P')
    expect(paragraph).toHaveAttribute('aria-hidden', 'true')
    const block = canvas.getByText('Block')
    expect(block.tagName).toBe('DIV')
    expect(block).toHaveAttribute('aria-hidden', 'true')
  },
}
