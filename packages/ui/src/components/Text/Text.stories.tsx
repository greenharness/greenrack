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

export const Hidden: Story = {
  render: () => (
    <html.div>
      <Text aria-hidden>1.</Text>
      <Text>Step one</Text>
    </html.div>
  ),
  play: async ({canvasElement}) => {
    await expect(canvasElement.querySelector('[aria-hidden="true"]')).toHaveTextContent('1.')
  },
}

export const DescribedBy: Story = {
  render: () => (
    <html.div>
      <Text id="hint">We never share your email.</Text>
      <Text as="p" aria-describedby="hint">
        Email
      </Text>
    </html.div>
  ),
  play: async ({canvas}) => {
    await expect(canvas.getByText('We never share your email.')).toHaveAttribute('id', 'hint')
    const paragraph = canvas.getByText('Email')
    await expect(paragraph.tagName).toBe('P')
    await expect(paragraph).toHaveAttribute('aria-describedby', 'hint')
  },
}
