import type {Meta, StoryObj} from '@storybook/react'
import {html} from 'react-strict-dom'
import {expect} from 'storybook/test'
import {Text} from './Text'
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

// A button's consequence is plain Text with an id, which the button names.
// (A form field's hint is Field.Description, which wires this itself.)
export const DescribesAControl: Story = {
  render: () => (
    <html.div>
      <html.button type="button" aria-describedby="archive-note">
        Archive
      </html.button>
      <Text id="archive-note" variant="bodySm" color="muted">
        Archived projects stay readable but take no new changes.
      </Text>
    </html.div>
  ),
  play: async ({canvas}) => {
    const note = 'Archived projects stay readable but take no new changes.'
    expect(canvas.getByText(note)).toHaveAttribute('id', 'archive-note')
    expect(canvas.getByRole('button', {name: 'Archive'})).toHaveAccessibleDescription(note)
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

// A truncated line keeps its full text on hover, on every element Text renders.
export const ForwardsTitle: Story = {
  render: () => (
    <html.div>
      <Text truncate title="Full span text">
        Span
      </Text>
      <Text as="p" title="Full paragraph text">
        Paragraph
      </Text>
      <Text as="div" title="Full block text">
        Block
      </Text>
    </html.div>
  ),
  play: async ({canvas}) => {
    expect(canvas.getByText('Span')).toHaveAttribute('title', 'Full span text')
    expect(canvas.getByText('Paragraph')).toHaveAttribute('title', 'Full paragraph text')
    expect(canvas.getByText('Block')).toHaveAttribute('title', 'Full block text')
  },
}
