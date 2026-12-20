import type {Meta, StoryObj} from '@storybook/react'
import {useEffect, useRef, useState} from 'react'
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
  const [atFirstReport, setAtFirstReport] = useState<string>('pending')
  // The answer the committed render held when the observer first reported.
  // This observer is registered after the hook's, so it is told in the same
  // delivery, before React renders anything the hook's observer set. A
  // `below` already true here came from the measurement at mount.
  const belowRef = useRef(below)
  belowRef.current = below
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      setAtFirstReport((seen) => (seen === 'pending' ? String(belowRef.current) : seen))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <html.div data-testid="host" ref={ref} style={styles.host}>
      <html.span data-testid="below">{String(below)}</html.span>
      <html.span data-testid="at-first-report">{atFirstReport}</html.span>
    </html.div>
  )
}

export const MeasuresAtMount: Story = {
  render: () => <Probe />,
  play: async ({canvasElement}) => {
    const text = (id: string) =>
      canvasElement.querySelector(`[data-testid="${id}"]`)?.textContent ?? ''
    await waitFor(() => expect(text('at-first-report')).not.toBe('pending'))
    // True before the observer's first report: the mount measurement.
    await expect(text('at-first-report')).toBe('true')
    await expect(text('below')).toBe('true')

    // Widened past `sm`: the answer flips.
    const host = canvasElement.querySelector<HTMLElement>('[data-testid="host"]')!
    host.style.width = '800px'
    await waitFor(() => expect(text('below')).toBe('false'))
  },
}
