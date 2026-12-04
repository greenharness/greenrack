import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it, vi} from 'vitest'

vi.mock('react-strict-dom', () => ({html: {span: 'span', p: 'p', div: 'div'}}))
vi.mock('../src/components/Text/styles.css', () => ({styles: {}}))
vi.mock('@greenharness/greenrack-tokens/tokens/type-presets.css', () => ({typePresets: {}}))

const {Text} = await import('../src/components/Text/Text')

describe.each(['span', 'p', 'div'] as const)('Text as %s', (as) => {
  it('forwards id and aria-* props and drops unknown ones', () => {
    const unknown = {foo: 'bar'}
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
  })
})
