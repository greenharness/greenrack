import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {describe, expect, it, vi} from 'vitest'

// Every token resolves to its own name, so a style compares by token, not by
// a platform's pixel values.
const tokenNames = new Proxy({} as Record<string, string>, {
  get: (_target, key) => String(key),
})

vi.mock('react-strict-dom', () => ({
  css: {create: <T>(s: T) => s},
  html: {},
}))
vi.mock('@greenharness/greenrack-tokens/tokens/colors.css', () => ({colors: tokenNames}))
vi.mock('@greenharness/greenrack-tokens/tokens/spacing.css', () => ({
  spacing: tokenNames,
  radii: tokenNames,
  microSpacing: tokenNames,
}))
vi.mock('@greenharness/greenrack-tokens/tokens/typography.css', () => ({typography: tokenNames}))
vi.mock('@greenharness/greenrack-tokens/tokens/sizes.css', () => ({sizes: tokenNames}))
vi.mock('@greenharness/greenrack-tokens/tokens/borders.css', () => ({borders: tokenNames}))
vi.mock('@greenharness/greenrack-tokens/tokens/layers.css', () => ({layers: tokenNames}))
vi.mock('@greenharness/greenrack-tokens/tokens/effects.css', () => ({effects: tokenNames}))
vi.mock('@greenharness/greenrack-tokens/tokens/motion.css', () => ({
  duration: tokenNames,
  easing: tokenNames,
}))
vi.mock('@greenharness/greenrack-tokens/tokens/shadows.css', () => ({shadows: tokenNames}))

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

describe('native Listbox group heading', () => {
  it('takes the web groupLabel tokens key by key', async () => {
    const {sheetStyles: native} = await import('../src/components/Listbox/native.css')
    const {styles: web} = await import('../src/components/Listbox/styles.css')
    expect(native.groupLabel).toEqual(web.groupLabel)
  })

  it('is not the centred empty-message style', async () => {
    const {sheetStyles: native} = await import('../src/components/Listbox/native.css')
    expect(native.groupLabel).not.toHaveProperty('textAlign', 'center')
    expect(native.groupLabel).not.toHaveProperty('alignItems')
    expect(native.groupLabel).not.toHaveProperty('flexDirection')
  })

  it('renders the group heading with groupLabel, not empty', () => {
    const source = readFileSync(here('../src/components/Listbox/Listbox.native.tsx'), 'utf8')
    const start = source.indexOf('function Group(')
    const end = source.indexOf('function Empty(')
    // A renamed or reordered function must fail here, not slice nothing.
    expect(start).toBeGreaterThanOrEqual(0)
    expect(end).toBeGreaterThan(start)
    const group = source.slice(start, end)
    expect(group).toContain('sheetStyles.groupLabel')
    expect(group).not.toContain('sheetStyles.empty')
    // The heading element carries both its role and its style.
    expect(group).toMatch(/<html\.span role="heading"\s+style=\{sheetStyles\.groupLabel\}/)
    // A View-backed div is no accessibility element: iOS drops the role.
    expect(group).not.toMatch(/<html\.div role="heading"/)
  })

  it('names no level: the web label implies none and react-strict-dom maps no aria-level on native', () => {
    const slice = (file: string) => {
      const source = readFileSync(here(file), 'utf8')
      const start = source.indexOf('function Group(')
      const end = source.indexOf('function Empty(')
      // A renamed or reordered function must fail here, not slice nothing.
      expect(start).toBeGreaterThanOrEqual(0)
      expect(end).toBeGreaterThan(start)
      return source.slice(start, end)
    }
    expect(slice('../src/components/Listbox/Listbox.native.tsx')).not.toContain('aria-level')
    expect(slice('../src/components/Listbox/Listbox.tsx')).not.toMatch(/role="heading"|aria-level/)
  })
})
