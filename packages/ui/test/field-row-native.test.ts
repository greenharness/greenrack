import {describe, expect, it, vi} from 'vitest'

// On React Native a Field.Row is a plain wrapping Cluster: no row line, each
// Field keeps its own error below its control (FieldRow.native.tsx).
vi.mock('../src/components/Cluster/Cluster', () => ({Cluster: 'Cluster'}))

const {Row, RowBoundary, RowError, useRowSlot} =
  await import('../src/components/Field/FieldRow.native')

interface El {
  type: unknown
  props: Record<string, unknown>
}

describe('Field.Row on React Native', () => {
  it('renders its children in a wrapping Cluster, with no row line', () => {
    const row = Row({children: 'kids'}) as unknown as El
    expect(row.type).toBe('Cluster')
    expect(row.props).toMatchObject({gap: 'sm', align: 'end', children: 'kids'})
    const tight = Row({gap: 'xs', children: 'kids'}) as unknown as El
    expect(tight.props.gap).toBe('xs')
  })

  it('gives a Field no slot, so its error stays below its control', () => {
    expect(useRowSlot('e', 'c', true)).toEqual({
      rootRef: undefined,
      inRow: false,
      slot: null,
      fallbackLabel: undefined,
    })
  })

  it('renders no row error, and a boundary passes its children through', () => {
    expect(RowError({slot: {} as never, children: 'Enter a date'})).toBeNull()
    expect((RowBoundary({children: 'kids'}) as unknown as El).props.children).toBe('kids')
  })
})
