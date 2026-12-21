import type {Meta, StoryObj} from '@storybook/react'
import {useEffect, useLayoutEffect, useRef} from 'react'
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
  // An ordered log of what happened: each committed `below`, and the
  // ResizeObserver's first report. A commit with `true` ahead of the report
  // came from the measurement at mount. The log is written in effects and
  // mirrored to a data attribute, never read back in a callback, so the test
  // does not depend on when React renders relative to the observer.
  const log = useRef<string[]>([])
  useLayoutEffect(() => {
    log.current.push(`below:${below}`)
    ref.current?.setAttribute('data-log', log.current.join(' '))
  })
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      if (log.current.includes('report')) return
      log.current.push('report')
      element.setAttribute('data-log', log.current.join(' '))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <html.div data-testid="host" ref={ref} style={styles.host}>
      <html.span data-testid="below">{String(below)}</html.span>
    </html.div>
  )
}

export const MeasuresAtMount: Story = {
  render: () => <Probe />,
  play: async ({canvasElement}) => {
    const text = (id: string) =>
      canvasElement.querySelector(`[data-testid="${id}"]`)?.textContent ?? ''
    const host = canvasElement.querySelector<HTMLElement>('[data-testid="host"]')!
    const log = () => host.getAttribute('data-log') ?? ''
    await waitFor(() => expect(log()).toContain('report'))
    // A true commit precedes the observer's first report: the mount measurement.
    const before = log().split(' report')[0]
    await expect(before).toContain('below:true')
    await expect(text('below')).toBe('true')

    // Widened past `sm`: the answer flips.
    host.style.width = '800px'
    await waitFor(() => expect(text('below')).toBe('false'))
  },
}
