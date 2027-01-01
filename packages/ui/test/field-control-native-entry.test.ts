import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {describe, expect, it, vi} from 'vitest'

// The native package entry (the `react-native` condition of `.`) exports the
// Field hook and its props type as the web entry does, so a native consumer
// imports them from `@greenharness/greenrack-ui`, not an internal module path.
//
// The whole native barrel does not load under node (react-native, compiled
// StyleX), so every module it re-exports from is stubbed except FieldContext,
// which loads for real: the assertion is on the barrel's own wiring.
const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src')
const barrel = readFileSync(path.join(src, 'index.native.ts'), 'utf8')
const fieldContext = path.join(src, 'components/Field/FieldContext')

for (const [, specifier] of barrel.matchAll(/from\s+'([^']+)'/g)) {
  const plain = path.join(src, specifier)
  if (plain === fieldContext) continue
  // A native-only module (PortalHost.native.tsx) resolves to its .native file.
  const nativeOnly = ['.native.ts', '.native.tsx'].find(
    (ext) => !existsSync(`${plain}.ts`) && !existsSync(`${plain}.tsx`) && existsSync(plain + ext),
  )
  const target = nativeOnly ? plain + nativeOnly : plain
  vi.doMock(
    target,
    () => new Proxy({}, {get: (_t, name) => (name === 'then' ? undefined : () => null)}),
  )
}

describe('native entry: useFieldControl', () => {
  it('exports useFieldControl from FieldContext', async () => {
    const entry = await import('../src/index.native')
    const {useFieldControl} = await import('../src/components/Field/FieldContext')
    expect(typeof entry.useFieldControl).toBe('function')
    expect(entry.useFieldControl).toBe(useFieldControl)
  })
})
