import type {Meta, StoryObj} from '@storybook/react'
import {expect, userEvent, waitFor, within} from 'storybook/test'
import {StrictMode, useState} from 'react'
import {html} from 'react-strict-dom'
import {useExitComplete} from './useExitComplete'

// The helper every overlay's end-of-exit notice goes through: once per
// present true-to-false, focus return first, never on a mount that is closed.
const meta: Meta = {title: 'Shared/useExitComplete'}

export default meta
type Story = StoryObj

function Harness({startPresent}: {startPresent: boolean}) {
  const [present, setPresent] = useState(startPresent)
  const [log, setLog] = useState<string[]>([])
  // A new function every render: the latest one must be the one called.
  const [label, setLabel] = useState('first')
  useExitComplete(
    present,
    () => setLog((entries) => [...entries, `notice:${label}`]),
    () => setLog((entries) => [...entries, 'focus']),
  )
  return (
    <html.div>
      <html.button onClick={() => setPresent((p) => !p)}>Toggle</html.button>
      <html.button onClick={() => setLabel('second')}>Relabel</html.button>
      <html.p>{`Log: ${log.join(',')}`}</html.p>
    </html.div>
  )
}

/** A mount that is already closed reports nothing. */
export const NoNoticeOnClosedMount: Story = {
  render: () => <Harness startPresent={false} />,
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await new Promise((resolve) => setTimeout(resolve, 50))
    await expect(canvas.getByText('Log:')).toBeInTheDocument()
    // Then one open and one close: exactly one pair, so the helper is live.
    await userEvent.click(canvas.getByRole('button', {name: 'Toggle'}))
    await userEvent.click(canvas.getByRole('button', {name: 'Toggle'}))
    await waitFor(() => expect(canvas.getByText('Log: focus,notice:first')).toBeInTheDocument())
  },
}

/** Focus return runs before the notice, once per exit, and the latest callback wins. */
export const FocusThenNoticeOncePerExit: Story = {
  render: () => (
    <StrictMode>
      <Harness startPresent />
    </StrictMode>
  ),
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('Log:')).toBeInTheDocument()
    await userEvent.click(canvas.getByRole('button', {name: 'Relabel'}))
    await userEvent.click(canvas.getByRole('button', {name: 'Toggle'}))
    await waitFor(() => expect(canvas.getByText('Log: focus,notice:second')).toBeInTheDocument())
    await userEvent.click(canvas.getByRole('button', {name: 'Toggle'}))
    await userEvent.click(canvas.getByRole('button', {name: 'Toggle'}))
    await waitFor(() =>
      expect(canvas.getByText('Log: focus,notice:second,focus,notice:second')).toBeInTheDocument(),
    )
  },
}
