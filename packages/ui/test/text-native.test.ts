import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it, vi} from 'vitest'

vi.mock('react-strict-dom', () => ({html: {span: 'span', p: 'p', div: 'div'}}))
vi.mock('../src/components/Text/styles.css', () => ({styles: {}}))
vi.mock('@greenharness/greenrack-tokens/tokens/type-presets.css', () => ({typePresets: {}}))

const {Text} = await import('../src/components/Text/Text')
const {meta} = await import('../src/components/Text/Text.meta')

// The ARIA globals Text forwards, written out here as the independent basis.
const globals = {
  'aria-hidden': true,
  'aria-label': 'Note',
  'aria-labelledby': 'a',
  'aria-describedby': 'b',
  'aria-details': 'c',
  'aria-live': 'polite',
  'aria-atomic': true,
  'aria-busy': true,
  'aria-current': 'step',
  'aria-owns': 'd',
  'aria-keyshortcuts': 'Alt+A',
} as const

describe('Text forwards every ARIA global', () => {
  it('renders each of the 11 attributes', () => {
    const markup = renderToStaticMarkup(createElement(Text, {...globals, children: 'x'}))
    for (const name of Object.keys(globals)) expect(markup).toContain(`${name}=`)
  })

  it('names each of them in its meta', () => {
    for (const name of Object.keys(globals)) expect(meta.description).toContain(`\`${name}\``)
  })
})

// react-strict-dom is mocked to plain tags: this proves what Text hands to
// html.*, on the shared Text.tsx that native also runs. What RSD native then
// maps (aria-hidden, aria-label, id; not aria-describedby or aria-current) is
// read from its source, not tested here; the stories cover real RSD on web.
describe.each(['span', 'p', 'div'] as const)('Text as %s', (as) => {
  it('forwards id and the global aria-* props and drops everything else', () => {
    const unknown = {
      foo: 'bar',
      style: {color: 'red'},
      role: 'button',
      'data-x': 'y',
      'aria-checked': true,
    }
    const markup = renderToStaticMarkup(
      createElement(Text, {
        as,
        id: 'note',
        'aria-hidden': true,
        'aria-label': 'Note',
        ...unknown,
        children: 'x',
      }),
    )
    expect(markup.startsWith(`<${as} `)).toBe(true)
    expect(markup).toContain('id="note"')
    expect(markup).toContain('aria-hidden="true"')
    expect(markup).toContain('aria-label="Note"')
    expect(markup).not.toContain('foo')
    expect(markup).not.toContain('style=')
    expect(markup).not.toContain('role=')
    expect(markup).not.toContain('data-x')
    expect(markup).not.toContain('aria-checked')
  })
})
