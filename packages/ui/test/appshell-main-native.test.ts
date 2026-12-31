import {createElement, type ReactNode} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

type P = {children?: ReactNode; [key: string]: unknown}

// react-strict-dom mocked to plain tags: the test counts the `main` elements
// the native AppShell and PageShell render together.
function tag(name: string) {
  return ({children, style: _style, ...rest}: P) => createElement(name, rest, children)
}

function mockModules() {
  vi.doMock('react-strict-dom', () => ({
    css: {create: <T>(s: T) => s},
    html: {
      main: tag('main'),
      div: tag('div'),
      header: tag('header'),
      nav: tag('nav'),
    },
  }))
  vi.doMock('../src/components/Button/Button', () => ({Button: tag('button')}))
  vi.doMock('../src/components/Drawer/Drawer', () => ({Drawer: {}}))
  vi.doMock('../src/shared/safeArea.native', () => ({useSafeAreaInsets: () => ({top: 0})}))
  vi.doMock('../src/components/Icon', () => ({Icon: () => null}))
  vi.doMock('../src/components/AppShell/native.css', () => ({
    nativeStyles: {barTop: () => ({})},
  }))
  vi.doMock('../src/components/PageShell/styles.css', () => ({styles: {}}))
}

const count = (html: string) => (html.match(/<main[\s>]/g) ?? []).length

beforeEach(() => vi.resetModules())
afterEach(() => vi.resetModules())

describe('one main landmark on native', () => {
  it('keeps one main for a PageShell inside AppShell.Main', async () => {
    mockModules()
    const {AppShell} = await import('../src/components/AppShell/AppShell.native')
    const {PageShell} = await import('../src/components/PageShell/PageShell')
    const html = renderToStaticMarkup(
      createElement(AppShell.Root, {
        menuLabel: 'Menu',
        closeLabel: 'Close',
        skipLabel: 'Skip',
        children: createElement(AppShell.Main, {
          children: createElement(PageShell, {children: 'Page'}),
        }),
      }),
    )
    expect(count(html)).toBe(1)
    expect(html).toContain('Page')
  })

  it('renders its own main for a PageShell outside an AppShell', async () => {
    mockModules()
    const {PageShell} = await import('../src/components/PageShell/PageShell')
    const html = renderToStaticMarkup(createElement(PageShell, {children: 'Page'}))
    expect(count(html)).toBe(1)
  })
})
