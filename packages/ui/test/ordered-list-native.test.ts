import {createElement, type ReactNode} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

// react-strict-dom mocked to plain tags, with html.div a component that
// records its props: renderToStaticMarkup prints "10." for both "10." and
// ["10", "."], and React Native renders the second as two text nodes.
const divCalls: Array<{children?: ReactNode; [key: string]: unknown}> = []

function mockModules(isNative: boolean, fontScale = 1) {
  vi.doMock('react-strict-dom', () => ({
    css: {create: <T>(s: T) => s},
    html: {
      ol: 'ol',
      li: 'li',
      span: 'span',
      p: 'p',
      div: (props: {children?: ReactNode; [key: string]: unknown}) => {
        divCalls.push(props)
        const {children, style: _style, ...rest} = props
        return createElement('div', rest, children)
      },
    },
  }))
  vi.doMock('../src/platform', () => ({isNative}))
  vi.doMock('../src/components/Text/styles.css', () => ({styles: {}}))
  vi.doMock('../src/components/OrderedList/styles.css', () => ({
    styles: {markerNative: (minWidth: number) => ({minWidth}), markerWeb: {minWidth: '1.625em'}},
  }))
  vi.doMock('../src/components/OrderedList/useFontScale', () => ({useFontScale: () => fontScale}))
  vi.doMock('@greenharness/greenrack-tokens/tokens/type-presets.css', () => ({typePresets: {}}))
}

async function render(start: number) {
  const {OrderedList} = await import('../src/components/OrderedList/OrderedList')
  return renderToStaticMarkup(
    createElement(OrderedList.Root, {
      start,
      children: [
        createElement(OrderedList.Item, {key: 'a', children: 'Tenth'}),
        createElement(OrderedList.Item, {key: 'b', 'aria-current': 'step', children: 'Eleventh'}),
      ],
    }),
  )
}

// The div Text renders for the marker: the only div whose child is the number.
function markerDivs() {
  return divCalls.filter((p) => typeof p.children === 'string' && /^\d+\.$/.test(p.children))
}

beforeEach(() => {
  vi.resetModules()
  divCalls.length = 0
})
afterEach(() => vi.resetModules())

describe('OrderedList on native', () => {
  it('leaves the marker in the accessibility tree', async () => {
    mockModules(true)
    const markup = await render(10)
    expect(markup).toContain('>10.</div>')
    expect(markerDivs().map((p) => p['aria-hidden'])).toEqual([undefined, undefined])
  })

  it('hands the marker one string child, "10."', async () => {
    mockModules(true)
    await render(10)
    const marker = divCalls.find((p) => p.children === '10.')
    expect(marker).toBeDefined()
    expect(divCalls.some((p) => Array.isArray(p.children) && p.children.includes('.'))).toBe(false)
  })
})

describe('OrderedList number cell on native', () => {
  const cellWidth = () =>
    divCalls
      .filter((p) => Array.isArray(p.style))
      .flatMap((p) => p.style as Array<{minWidth?: unknown}>)
      .map((st) => st?.minWidth)
      .find((w) => w !== undefined)

  it('is listMarkerW (26) at font scale 1', async () => {
    mockModules(true, 1)
    await render(10)
    expect(cellWidth()).toBe(26)
  })

  it('quadruples at font scale 2 (text scales twice), so "10." keeps fitting', async () => {
    mockModules(true, 2)
    await render(10)
    expect(cellWidth()).toBe(104)
  })

  it('is 26 * 1.5^2 = 58.5 at font scale 1.5', async () => {
    mockModules(true, 1.5)
    await render(10)
    expect(cellWidth()).toBe(58.5)
  })

  it('stays the em-based width on the web whatever the scale', async () => {
    mockModules(false, 2)
    await render(10)
    expect(cellWidth()).toBe('1.625em')
  })
})

describe('OrderedList on the web', () => {
  it('hides the marker', async () => {
    mockModules(false)
    const markup = await render(10)
    expect(markerDivs().map((p) => p['aria-hidden'])).toEqual([true, true])
    expect(markup).toContain('role="list"')
    expect(markup).toContain('aria-current="step"')
  })

  it('throws for an Item outside a Root', async () => {
    mockModules(false)
    const {OrderedList} = await import('../src/components/OrderedList/OrderedList')
    expect(() => renderToStaticMarkup(createElement(OrderedList.Item, {children: 'x'}))).toThrow(
      'OrderedList.Item must be used within OrderedList.Root',
    )
  })
})
