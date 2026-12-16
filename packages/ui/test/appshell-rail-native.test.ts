import {createElement, type ReactNode} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

type P = {children?: ReactNode; [key: string]: unknown}

// react-strict-dom and Drawer mocked to plain tags: the drawer title is a
// `<h2>`, the landmark a `<nav aria-label>`, so the two values can be told apart.
function tag(name: string) {
  return ({children, style: _style, ...rest}: P) => createElement(name, rest, children)
}

function mockModules() {
  vi.doMock('react-strict-dom', () => ({
    css: {create: <T>(s: T) => s},
    html: {main: tag('main'), div: tag('div'), header: tag('header'), nav: tag('nav')},
  }))
  vi.doMock('../src/components/Button/Button', () => ({Button: tag('button')}))
  vi.doMock('../src/components/Drawer/Drawer', () => ({
    Drawer: {
      Root: tag('div'),
      Portal: tag('div'),
      Header: tag('header'),
      Title: tag('h2'),
      Body: tag('div'),
      Close: tag('button'),
    },
  }))
  vi.doMock('../src/shared/safeArea.native', () => ({useSafeAreaInsets: () => ({top: 0})}))
  vi.doMock('../src/components/Icon', () => ({Icon: () => null}))
  vi.doMock('../src/components/AppShell/native.css', () => ({
    nativeStyles: {barTop: () => ({})},
  }))
}

async function renderRail(rail: Record<string, unknown>) {
  mockModules()
  const {AppShell} = await import('../src/components/AppShell/AppShell.native')
  return renderToStaticMarkup(
    createElement(AppShell.Root, {
      menuLabel: 'Menu',
      closeLabel: 'Close',
      skipLabel: 'Skip',
      children: createElement(AppShell.Rail, {children: 'Links', ...rail} as never),
    }),
  )
}

const title = (html: string) => /<h2[^>]*>([^<]*)<\/h2>/.exec(html)?.[1]
const landmark = (html: string) => /<nav[^>]*aria-label="([^"]*)"/.exec(html)?.[1]

beforeEach(() => vi.resetModules())
afterEach(() => vi.resetModules())

describe('native AppShell.Rail drawerTitle', () => {
  it('titles the drawer apart from the landmark label', async () => {
    const html = await renderRail({'aria-label': 'Main', drawerTitle: 'Browse'})
    expect(title(html)).toBe('Browse')
    expect(landmark(html)).toBe('Main')
  })

  it('falls back to aria-label when drawerTitle is absent', async () => {
    const html = await renderRail({'aria-label': 'Main'})
    expect(title(html)).toBe('Main')
    expect(landmark(html)).toBe('Main')
  })

  it('falls back to aria-label when drawerTitle is empty', async () => {
    const html = await renderRail({'aria-label': 'Main', drawerTitle: ''})
    expect(title(html)).toBe('Main')
    expect(landmark(html)).toBe('Main')
  })
})
