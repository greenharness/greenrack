import {createElement, type ReactNode} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it, vi} from 'vitest'
import {
  BarChart,
  type BarChartDatum,
  type BarChartSeries,
} from '../src/components/BarChart/BarChart'

// The unit project runs under node with no StyleX plugin, so the real
// react-strict-dom and the style modules cannot compile here. The html stubs
// drop `style` (BarChart passes arrays with `false` entries), keep role,
// aria-label and children, and the styles are inert. The four style functions
// are called at render time, so they must exist.

vi.mock('react-strict-dom', () => {
  type Props = {
    children?: ReactNode
    style?: unknown
    [key: string]: unknown
  }
  const tag = (name: string) => (props: Props) => {
    const {children, style: _style, ...rest} = props
    return createElement(name, rest, children)
  }
  return {
    css: {create: <T>(s: T) => s},
    html: {div: tag('div'), span: tag('span')},
  }
})

// Every gridline position BarChart computes, so a NaN from the niceScale(0)
// path is visible even though the stub drops the style it lands in.
const gridlinePercents = vi.hoisted(() => [] as number[])

vi.mock('../src/components/BarChart/styles.css', () => ({
  styles: {
    success: {},
    error: {},
    warning: {},
    info: {},
    muted: {},
    gridlineAt: (percent: number) => {
      gridlinePercents.push(percent)
      return {}
    },
    stackAt: () => ({}),
    segmentAt: () => ({}),
    rowSegmentAt: () => ({}),
  },
}))

vi.mock('../src/styles/visually-hidden.css', () => ({
  visuallyHidden: {base: {}, text: {}},
}))

const series: BarChartSeries[] = [
  {key: 'resolved', label: 'Resolved', tone: 'success'},
  {key: 'escalated', label: 'Escalated', tone: 'error'},
]

const LABEL = 'Resolved and escalated per day'

function render(
  data: readonly BarChartDatum[],
  extra: {orientation?: 'vertical' | 'row'; categoryLabel?: string} = {},
): string {
  return renderToStaticMarkup(
    createElement(BarChart, {series, data, 'aria-label': LABEL, ...extra}),
  )
}

function count(markup: string, needle: string): number {
  return markup.split(needle).length - 1
}

describe('BarChart with no data', () => {
  it('renders vertically: labelled drawing, header-only table', () => {
    gridlinePercents.length = 0
    let markup = ''
    expect(() => {
      markup = render([])
    }).not.toThrow()
    expect(markup).toContain(`role="img" aria-label="${LABEL}"`)
    expect(markup).toContain(`role="table" aria-label="${LABEL}, data"`)
    expect(count(markup, 'role="columnheader"')).toBe(series.length)
    expect(count(markup, 'role="row"')).toBe(1)
    expect(markup).not.toContain('role="rowheader"')
    expect(markup).not.toMatch(/NaN|undefined/)
    // niceScale(0) still yields three gridlines: each position must be finite.
    expect(gridlinePercents.length).toBeGreaterThan(0)
    expect(gridlinePercents.every(Number.isFinite)).toBe(true)
  })

  it('renders row orientation: labelled drawing, header-only table', () => {
    let markup = ''
    expect(() => {
      markup = render([], {orientation: 'row'})
    }).not.toThrow()
    expect(markup).toContain(`role="img" aria-label="${LABEL}"`)
    expect(count(markup, 'role="columnheader"')).toBe(series.length)
    expect(count(markup, 'role="row"')).toBe(1)
    expect(markup).not.toContain('role="rowheader"')
    expect(markup).not.toMatch(/NaN|undefined/)
  })

  it('keeps the categoryLabel as the first header cell', () => {
    const markup = render([], {categoryLabel: 'Day'})
    expect(markup).toMatch(/role="columnheader">Day</)
    expect(count(markup, 'role="columnheader"')).toBe(series.length + 1)
    expect(count(markup, 'role="row"')).toBe(1)
    expect(markup).not.toContain('role="rowheader"')
  })

  it('control: one datum with a positive value renders a rowheader and a data row', () => {
    const markup = render([{label: 'Mon', values: {resolved: 3, escalated: 1}}])
    expect(count(markup, 'role="rowheader"')).toBe(1)
    expect(count(markup, 'role="row"')).toBe(2)
  })
})
