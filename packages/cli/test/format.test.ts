import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import {renderComponent} from '../src/format.js'
import {loadRegistry} from '../src/registry.js'
import type {ComponentEntry} from '../src/registry-types.js'

const registry = loadRegistry()

// Seven-letter words: eleven fill an 87-column line, ten make 79.
const WORD = 'abcdefg'
const prose = (words: number, word = WORD) => Array.from({length: words}, () => word).join(' ')

function component(description: string, props?: ComponentEntry['props']): ComponentEntry {
  return {
    name: 'Demo',
    kind: 'component',
    importPath: '@greenharness/greenrack-ui',
    sourcePath: 'packages/ui/src/demo.tsx',
    meta: {description, whenToUse: [], whenNotToUse: []} as unknown as ComponentEntry['meta'],
    props: props ?? null,
  }
}

// Colour is fixed at import; strip escape codes so a TTY run measures columns.
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[\\d+m`, 'g')
const stripAnsi = (text: string) => text.replace(ANSI, '')

// The output is the header, a blank line, then the wrapped description.
function descriptionLines(description: string): string[] {
  return stripAnsi(renderComponent(registry, 'Demo', component(description)))
    .split('\n')
    .slice(2)
}

// A prop description sits under a 12-space indent (the name column is 8 wide).
const PROP_INDENT = ' '.repeat(12)
function propDescriptionLines(description: string): string[] {
  const entry = component('Demo component', [
    {name: 'size', type: 'string', required: false, description},
  ])
  return stripAnsi(renderComponent(registry, 'Demo', entry))
    .split('\n')
    .filter((line) => line.startsWith(PROP_INDENT))
}

const widest = (lines: string[]) => Math.max(...lines.map((line) => line.length))

// Stubs `process.stdout.columns`, which is undefined when stdout is piped.
const originalColumns = Object.getOwnPropertyDescriptor(process.stdout, 'columns')
function setColumns(columns: number | undefined): void {
  Object.defineProperty(process.stdout, 'columns', {
    value: columns,
    configurable: true,
    writable: true,
  })
}

// A runner may export COLUMNS; every test starts without it and gets it back.
const originalEnvColumns = process.env.COLUMNS
beforeEach(() => {
  delete process.env.COLUMNS
})

afterEach(() => {
  if (originalEnvColumns === undefined) delete process.env.COLUMNS
  else process.env.COLUMNS = originalEnvColumns
  if (originalColumns) Object.defineProperty(process.stdout, 'columns', originalColumns)
  else Reflect.deleteProperty(process.stdout, 'columns')
})

describe('wrapped prose follows the terminal width', () => {
  it('keeps every description line within 80 columns and keeps every word', () => {
    setColumns(80)
    const text = prose(30)
    const lines = descriptionLines(text)
    for (const line of lines) expect(line.length).toBeLessThanOrEqual(80)
    expect(lines.join(' ').split(' ')).toEqual(text.split(' '))
  })

  it('fills up to 88 columns on a wider terminal, never more', () => {
    setColumns(120)
    const lines = descriptionLines(prose(30))
    expect(widest(lines)).toBe(87)
  })

  it('reads the width at each call, not once at import', () => {
    setColumns(80)
    const narrow = descriptionLines(prose(30))
    setColumns(120)
    const wide = descriptionLines(prose(30))
    expect(widest(narrow)).toBeLessThanOrEqual(80)
    expect(widest(wide)).toBe(87)
  })

  it('falls back to 80 columns when stdout is piped or reports 0 columns', () => {
    for (const columns of [undefined, 0]) {
      setColumns(columns)
      const lines = descriptionLines(prose(30))
      expect(widest(lines)).toBeLessThanOrEqual(80)
      // Not one word per line: a 0 width must not reach the wrap.
      expect(lines.some((line) => line.includes(' '))).toBe(true)
    }
  })

  it('keeps every word, one per line, when each word is wider than the terminal', () => {
    setColumns(10)
    // Fourteen-letter words: none fits a 10-column line, so each takes its own line.
    const text = prose(5, 'abcdefghijklmn')
    const lines = descriptionLines(text)
    expect(lines).toHaveLength(5)
    expect(lines.join(' ').split(' ')).toEqual(text.split(' '))
  })

  it('reads COLUMNS when stdout reports no columns', () => {
    setColumns(undefined)
    process.env.COLUMNS = '60'
    expect(widest(descriptionLines(prose(40)))).toBe(55)
  })

  it.each(['wide', '0', ' 80', ''])('ignores COLUMNS=%j and falls back to 80', (value) => {
    setColumns(undefined)
    process.env.COLUMNS = value
    expect(widest(descriptionLines(prose(40)))).toBe(79)
  })

  it('lets the terminal win over COLUMNS', () => {
    setColumns(120)
    process.env.COLUMNS = '40'
    expect(widest(descriptionLines(prose(40)))).toBe(87)
  })

  it('wraps at 40 columns, description and indented prop description alike', () => {
    setColumns(40)
    const text = Array.from({length: 40}, () => 'abcdef').join(' ')
    const lines = descriptionLines(text)
    for (const line of lines) expect(line.length).toBeLessThanOrEqual(40)
    expect(lines.join(' ').split(' ')).toEqual(text.split(' '))

    const propLines = propDescriptionLines(text)
    for (const line of propLines) expect(line.length).toBeLessThanOrEqual(40)
    expect(
      propLines
        .map((line) => line.trim())
        .join(' ')
        .split(' '),
    ).toEqual(text.split(' '))
  })

  it('keeps prop descriptions within 80 columns, indent included', () => {
    setColumns(80)
    const lines = propDescriptionLines(prose(30, 'abcdef'))
    expect(lines.length).toBeGreaterThan(1)
    for (const line of lines) expect(line.length).toBeLessThanOrEqual(80)
  })

  it('documents the overflow: a word longer than the indented budget stays whole', () => {
    setColumns(80)
    const word = 'x'.repeat(69)
    const lines = propDescriptionLines(word)
    expect(lines).toEqual([PROP_INDENT + word])
    expect(lines[0].length).toBe(81)
  })
})
