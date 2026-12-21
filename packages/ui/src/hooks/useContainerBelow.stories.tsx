import type {Meta, StoryObj} from '@storybook/react'
import {useRef} from 'react'
import {expect, waitFor} from 'storybook/test'
import {css, html} from 'react-strict-dom'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'
import {useContainerBelow} from './useContainerBelow'

/**
 * `useContainerBelow` measures its element when it mounts, not only when the
 * ResizeObserver first reports. Test-only.
 */
const meta: Meta = {
  title: 'Hooks/useContainerBelow',
  tags: ['!dev', '!autodocs'],
  parameters: {layout: 'fullscreen'},
}
export default meta

type Story = StoryObj

const styles = css.create({
  // A dialogSm (400px) box in a wide page: narrower than `sm` (640px) by its own width.
  host: {width: sizes.dialogSm},
})

function Probe() {
  const ref = useRef<HTMLDivElement>(null)
  const below = useContainerBelow(ref, 'sm')
  return (
    <html.div data-testid="host" ref={ref} style={styles.host}>
      <html.span data-testid="below">{String(below)}</html.span>
    </html.div>
  )
}

const text = (root: HTMLElement, id: string) =>
  root.querySelector(`[data-testid="${id}"]`)?.textContent ?? ''

export const MeasuresAtMount: Story = {
  render: () => <Probe />,
  // A ResizeObserver that never reports: `below` can only turn true from the
  // measurement at mount, whatever order React and the observer would run in.
  beforeEach: () => {
    const real = window.ResizeObserver
    window.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
    return () => {
      window.ResizeObserver = real
    }
  },
  play: async ({canvasElement}) => {
    await waitFor(() => expect(text(canvasElement, 'below')).toBe('true'))
  },
}

export const FollowsResize: Story = {
  render: () => <Probe />,
  play: async ({canvasElement}) => {
    await waitFor(() => expect(text(canvasElement, 'below')).toBe('true'))
    // Widened past `sm`: the answer flips.
    const host = canvasElement.querySelector<HTMLElement>('[data-testid="host"]')
    await expect(host).not.toBeNull()
    if (!host) return
    host.style.width = '800px'
    await waitFor(() => expect(text(canvasElement, 'below')).toBe('false'))
  },
}
