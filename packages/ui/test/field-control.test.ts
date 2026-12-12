import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import {FieldContext, useFieldControl} from '../src/components/Field/FieldContext'
import type {FieldContextValue} from '../src/components/Field/FieldContext'

// The unit project is node, with no DOM: a probe component prints what the hook returns.
function Probe() {
  return createElement('output', null, JSON.stringify(useFieldControl()))
}

function read(context: FieldContextValue | null): unknown {
  const html = renderToStaticMarkup(
    createElement(FieldContext.Provider, {value: context}, createElement(Probe)),
  )
  return JSON.parse(html.replace(/^<output>|<\/output>$/g, '').replace(/&quot;/g, '"'))
}

const base: FieldContextValue = {
  controlId: 'f-control',
  labelId: 'f-label',
  descriptionId: 'f-description',
  errorId: 'f-error',
  invalid: false,
}

describe('useFieldControl', () => {
  it('returns an empty object outside a Field', () => {
    expect(renderToStaticMarkup(createElement(Probe))).toBe('<output>{}</output>')
  })

  it('returns only the id for a Field with nothing else to say', () => {
    expect(Object.keys(read(base) as object)).toEqual(['id'])
  })

  it('names the label only once it has text, and carries each state that holds', () => {
    expect(
      read({
        ...base,
        labelText: 'Description',
        describedBy: 'f-description f-error',
        invalid: true,
        required: true,
        disabled: true,
      }),
    ).toEqual({
      id: 'f-control',
      'aria-labelledby': 'f-label',
      'aria-describedby': 'f-description f-error',
      'aria-invalid': true,
      'aria-required': true,
      'aria-disabled': true,
    })
  })
})
