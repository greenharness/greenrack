import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it, vi} from 'vitest'

vi.mock('react-strict-dom', () => ({html: {span: 'span', p: 'p', div: 'div'}}))
vi.mock('../src/components/Text/styles.css', () => ({styles: {}}))
vi.mock('@greenharness/greenrack-tokens/tokens/type-presets.css', () => ({typePresets: {}}))

const {Text} = await import('../src/components/Text/Text')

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
