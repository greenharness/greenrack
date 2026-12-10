import {describe, expect, it, vi} from 'vitest'

// Only react-native is mocked: the real hook files run.
vi.mock('react-native', () => ({useWindowDimensions: () => ({fontScale: 2})}))

describe('useFontScale', () => {
  it('reads the system font scale on native', async () => {
    const {useFontScale} = await import('../src/components/OrderedList/useFontScale.native')
    expect(useFontScale()).toBe(2)
  })

  it('is 1 on the web', async () => {
    const {useFontScale} = await import('../src/components/OrderedList/useFontScale')
    expect(useFontScale()).toBe(1)
  })
})
