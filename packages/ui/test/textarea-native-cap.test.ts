import {describe, expect, it, vi} from 'vitest'

vi.mock('react-strict-dom', () => ({css: {create: <T>(s: T) => s}}))

// The native cap is `rows` lines at the default size (14px * 1.5 = 21) times the
// system text size, which scales the text once, plus the vertical padding (8 + 8).
describe('Textarea maxRows on native', () => {
  it.each([
    [1, 3, 3 * 21 + 16],
    [1.5, 3, 3 * 31.5 + 16],
    [2, 4, 4 * 42 + 16],
  ])('at font scale %s, %s rows', async (fontScale, rows, expected) => {
    const {nativeStyles} = await import('../src/components/Textarea/native.css')
    expect(nativeStyles.maxRows(rows, fontScale)).toEqual({maxHeight: expected})
  })
})
