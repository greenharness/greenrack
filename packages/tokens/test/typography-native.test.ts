import {readFileSync} from 'node:fs'
import {describe, expect, it} from 'vitest'
import pkg from '../package.json'

// The native build holds the typography in px, so react-strict-dom does not
// fold the system font scale into the size a second time (rem resolves as
// fontScale * 16 * value there, and Text scales it again).
const url = (f: string) => new URL(`../src/tokens/${f}`, import.meta.url)
const text = (f: string) => readFileSync(url(f), 'utf8')

function group(source: string, name: string): Record<string, string> {
  const start = source.indexOf(`export const ${name} = css.defineVars({`)
  const body = source.slice(start, source.indexOf('\n})', start))
  const out: Record<string, string> = {}
  for (const m of body.matchAll(/^\s+(\w+):\s*'([^']*)'/gm)) out[m[1]!] = m[2]!
  return out
}

describe('typography.native.css.ts', () => {
  const web = text('typography.css.ts')
  const native = text('typography.native.css.ts')

  it.each(['typography', 'typeScale'])(
    '%s keeps the web keys and 16x the rem values in px',
    (g) => {
      const webValues = group(web, g)
      const nativeValues = group(native, g)
      expect(Object.keys(nativeValues)).toEqual(Object.keys(webValues))
      for (const [key, value] of Object.entries(webValues)) {
        const rem = /^(-?[0-9.]+)rem$/.exec(value)
        if (rem) expect(nativeValues[key], key).toBe(`${Number(rem[1]) * 16}px`)
        else expect(nativeValues[key], key).toBe(value)
      }
    },
  )

  it('holds no rem size outside a clamp()', () => {
    const sizes = Object.values({...group(native, 'typography'), ...group(native, 'typeScale')})
    expect(sizes.filter((v) => /[0-9]rem/.test(v) && !v.startsWith('clamp('))).toEqual([])
  })

  it('is reached by the presets through the package subpath, which follows the react-native condition', () => {
    const presets = text('type-presets.css.ts')
    expect(presets).toContain("from '@greenharness/greenrack-tokens/tokens/typography.css'")
    expect(presets).not.toContain("from './typography.css'")
  })

  it('is what the react-native condition resolves; the others stay on the web file', () => {
    const entry = pkg.exports['./tokens/typography.css']
    expect(entry['react-native']).toBe('./src/tokens/typography.native.css.ts')
    expect(entry.source).toBe('./src/tokens/typography.css.ts')
    expect(entry.default).toBe('./src/tokens/typography.css.ts')
  })
})
