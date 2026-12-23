import {act, createElement, useLayoutEffect, type ReactElement, type ReactNode} from 'react'
import type {ReactTestInstance, ReactTestRenderer} from 'react-test-renderer'
import {afterAll, beforeAll, describe, expect, it, vi} from 'vitest'

// useFieldControl in the native build: the shared Field.tsx, with the module
// graph Metro resolves on iOS and Android (FieldRow -> FieldRow.native). React
// is real, rendered by react-test-renderer, so the label's layout effect runs
// and its text registration re-renders the Field, as on a device.
vi.mock('react-strict-dom', () => ({html: new Proxy({}, {get: (_t, name) => String(name)})}))
vi.mock('../src/components/Field/styles.css', () => ({
  styles: new Proxy({}, {get: () => ({})}),
}))
vi.mock('../src/components/Cluster/Cluster', () => ({Cluster: 'Cluster'}))
vi.mock('../src/components/Field/FieldRow', () => import('../src/components/Field/FieldRow.native'))

// React 19 expects this flag where act() drives the renderer.
;(globalThis as {IS_REACT_ACT_ENVIRONMENT?: boolean}).IS_REACT_ACT_ENVIRONMENT = true

const {create} = await import('react-test-renderer')
const {Field} = await import('../src/components/Field/Field')
const NativeRow = await import('../src/components/Field/FieldRow.native')
const {useFieldControl} = await import('../src/components/Field/FieldContext')
type FieldControlProps = ReturnType<typeof useFieldControl>

// Silence only react-test-renderer's own deprecation notice; every other
// console.error still prints.
const consoleError = console.error
beforeAll(() => {
  vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('react-test-renderer is deprecated')) return
    consoleError(...args)
  })
})
afterAll(() => {
  vi.restoreAllMocks()
})

// A custom control: what it receives is recorded once per commit, in a layout
// effect, so a snapshot is a committed result and not a discarded render.
function probe(name: string, commits: FieldControlProps[]) {
  function Probe() {
    const control = useFieldControl()
    useLayoutEffect(() => {
      commits.push(control)
    })
    return createElement('div', {'data-probe': name, ...control})
  }
  return createElement(Probe)
}

interface FieldSpec {
  /** The Label's text, the Field's name when unset; `'none'` renders no Label. */
  label?: {text: string} | 'none'
  description?: boolean
  error?: boolean
  invalid?: boolean
  required?: boolean
  disabled?: boolean
}

function field(name: string, spec: FieldSpec, commits: FieldControlProps[]) {
  const children: ReactNode[] = []
  if (spec.label !== 'none') {
    const text = spec.label?.text ?? name
    children.push(createElement(Field.Label, {key: 'l', children: text}))
  }
  children.push(createElement('p', {key: 'c'}, probe(name, commits)))
  if (spec.description)
    children.push(createElement(Field.Description, {key: 'd', children: 'Help'}))
  if (spec.error) children.push(createElement(Field.Error, {key: 'e', children: 'Wrong'}))
  return createElement(Field.Root, {
    key: name,
    invalid: spec.invalid,
    required: spec.required,
    disabled: spec.disabled,
    children,
  })
}

function render(element: ReactElement): ReactTestRenderer {
  let renderer: ReactTestRenderer | undefined
  act(() => {
    renderer = create(element)
  })
  return renderer!
}

function last(commits: FieldControlProps[]): FieldControlProps {
  return commits[commits.length - 1]!
}

// The ids rendered in the host tree, read from the elements themselves.
function hostIds(root: ReactTestInstance, name: string) {
  const fieldRoot = root.find(
    (node) =>
      node.type === Field.Root &&
      node.findAll((inner) => inner.props['data-probe'] === name).length > 0,
  )
  const label = fieldRoot.findAll((node) => node.type === 'label')[0]
  const spans = fieldRoot.findAll(
    (node) => node.type === 'span' && typeof node.props.id === 'string',
  )
  const description = spans.find((node) => String(node.props.id).endsWith('-description'))
  const error = spans.find((node) => node.props.role === 'alert')
  return {
    labelId: label?.props.id as string | undefined,
    labelFor: label?.props.for as string | undefined,
    descriptionId: description?.props.id as string | undefined,
    errorId: error?.props.id as string | undefined,
  }
}

describe('useFieldControl in the native build', () => {
  it('loads FieldRow.native, as Metro resolves it', () => {
    expect(Field.Row).toBe(NativeRow.Row)
  })

  it('names the label only after it registers its text', () => {
    const commits: FieldControlProps[] = []
    const renderer = render(field('a', {label: {text: 'Description'}}, commits))
    const ids = hostIds(renderer.root, 'a')
    expect(commits.length).toBeGreaterThan(1)
    const first = commits[0]!
    expect(first.id).toBe(ids.labelFor)
    expect(first).not.toHaveProperty('aria-labelledby')
    const settled = last(commits)
    expect(settled['aria-labelledby']).toBe(ids.labelId)
    expect(settled.id).toBe(first.id)
    expect(settled.id).toMatch(/-control$/)
  })

  it('describes the control by its description then its error, with each state', () => {
    const commits: FieldControlProps[] = []
    const renderer = render(
      field('b', {description: true, error: true, invalid: true, required: true}, commits),
    )
    const ids = hostIds(renderer.root, 'b')
    expect(ids.descriptionId).toBeDefined()
    expect(ids.errorId).toBeDefined()
    const settled = last(commits)
    expect(settled['aria-describedby']).toBe(`${ids.descriptionId} ${ids.errorId}`)
    expect(settled['aria-invalid']).toBe(true)
    expect(settled['aria-required']).toBe(true)
    expect(settled).not.toHaveProperty('aria-disabled')
  })

  it('carries disabled, and omits each state that does not hold', () => {
    const disabled: FieldControlProps[] = []
    render(field('c', {disabled: true}, disabled))
    expect(last(disabled)['aria-disabled']).toBe(true)

    const plain: FieldControlProps[] = []
    render(field('d', {}, plain))
    expect(Object.keys(last(plain)).sort()).toEqual(['aria-labelledby', 'id'])
  })

  it('never names an empty label', () => {
    const commits: FieldControlProps[] = []
    render(field('e', {label: {text: ''}}, commits))
    expect(commits.length).toBeGreaterThan(0)
    for (const commit of commits) expect(commit).not.toHaveProperty('aria-labelledby')
  })

  it('keeps two Fields apart, and drops each reference when its element goes', () => {
    const full = {description: true, error: true, invalid: true}
    const one: FieldControlProps[] = []
    const two: FieldControlProps[] = []
    const tree = (spec: FieldSpec) =>
      createElement('section', null, field('one', spec, one), field('two', full, two))
    const renderer = render(tree(full))

    const idsOne = hostIds(renderer.root, 'one')
    const idsTwo = hostIds(renderer.root, 'two')
    for (const key of ['labelId', 'descriptionId', 'errorId'] as const) {
      expect(idsOne[key]).toBeDefined()
      expect(idsOne[key]).not.toBe(idsTwo[key])
    }
    expect(last(one).id).not.toBe(last(two).id)
    expect(last(one)).toMatchObject({
      id: idsOne.labelFor,
      'aria-labelledby': idsOne.labelId,
      'aria-describedby': `${idsOne.descriptionId} ${idsOne.errorId}`,
    })
    const twoSettled = {
      id: idsTwo.labelFor,
      'aria-labelledby': idsTwo.labelId,
      'aria-describedby': `${idsTwo.descriptionId} ${idsTwo.errorId}`,
      'aria-invalid': true,
    }
    expect(last(two)).toEqual(twoSettled)
    const controlId = last(one).id

    act(() => renderer.update(tree({...full, label: 'none'})))
    expect(last(one).id).toBe(controlId)
    expect(last(one)).not.toHaveProperty('aria-labelledby')
    expect(last(one)['aria-describedby']).toBe(`${idsOne.descriptionId} ${idsOne.errorId}`)

    act(() => renderer.update(tree({error: true, invalid: true, label: 'none'})))
    expect(last(one).id).toBe(controlId)
    expect(last(one)['aria-describedby']).toBe(idsOne.errorId)

    act(() => renderer.update(tree({invalid: true, label: 'none'})))
    expect(last(one).id).toBe(controlId)
    expect(last(one)).not.toHaveProperty('aria-describedby')
    expect(last(one)['aria-invalid']).toBe(true)

    expect(last(two)).toEqual(twoSettled)
    expect(hostIds(renderer.root, 'two')).toEqual(idsTwo)
  })
})
