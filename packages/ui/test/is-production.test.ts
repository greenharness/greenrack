import {readFileSync, readdirSync, statSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import vm from 'node:vm'
import {build} from 'esbuild'
import {describe, expect, it} from 'vitest'

// The development-only messages must go quiet in a consumer's production
// build. A browser bundle has no `process`: the consumer's bundler replaces
// the text `process.env.NODE_ENV` and nothing else, so each case bundles the
// real modules with esbuild, as an app build would, and runs the result in a
// fresh context that has no `process` (unless the case adds a stub).

const ui = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = path.join(ui, 'src')

const ENTRY = `
import {devWarnOnce} from './src/shared/devWarnOnce'
import {warnDropped} from './src/components/ThemeProvider/warnDropped'
import {columnWeights} from './src/components/Grid/columns'
globalThis.probe = {devWarnOnce, warnDropped, columnWeights}
`

/** `define` of `process.env.NODE_ENV`: a mode, or `keep` for an unreplaced read. */
async function bundle(mode: 'production' | 'development' | 'keep'): Promise<string> {
  const built = await build({
    stdin: {contents: ENTRY, resolveDir: ui, loader: 'ts'},
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    // esbuild's browser platform defines NODE_ENV itself when no define is
    // given; mapping the text to itself keeps the read as an unbundled page has it.
    define: {
      'process.env.NODE_ENV': mode === 'keep' ? 'process.env.NODE_ENV' : JSON.stringify(mode),
    },
    alias: {
      // The tokens package entry is its dist; test the source, as vitest.config.ts does.
      '@greenharness/greenrack-tokens/theme': path.resolve(ui, '../tokens/src/theme.ts'),
    },
    logLevel: 'silent',
  })
  return built.outputFiles[0].text
}

/** What the bundle puts on `globalThis.probe`, typed from the modules themselves. */
interface Probe {
  devWarnOnce: typeof import('../src/shared/devWarnOnce').devWarnOnce
  warnDropped: typeof import('../src/components/ThemeProvider/warnDropped').warnDropped
  columnWeights: typeof import('../src/components/Grid/columns').columnWeights
}

/** Run a bundle in a fresh context; every console call is recorded. */
function run(code: string, globals: Record<string, unknown> = {}) {
  const calls: string[] = []
  const record = (...args: unknown[]) => calls.push(args.map(String).join(' '))
  const context = vm.createContext({
    console: {warn: record, error: record, log: record},
    ...globals,
  })
  vm.runInContext(code, context)
  const probe = context.probe as Probe
  probe.devWarnOnce('Probe', 'code', 'a development warning')
  probe.warnDropped([{group: 'colors', key: 'accent', value: 'nope', reason: 'not a colour'}])
  probe.columnWeights([])
  return calls
}

describe('development messages in a browser bundle', () => {
  it('stay quiet when the bundler defines NODE_ENV as production', async () => {
    const calls = run(await bundle('production'))
    expect(calls).toEqual([])
  })

  it('show once each when the bundler defines NODE_ENV as development', async () => {
    const calls = run(await bundle('development'))
    expect(calls).toHaveLength(3)
    expect(calls[0]).toBe('[greenrack-ui Probe] a development warning')
    expect(calls[1]).toContain('[greenrack] ThemeProvider dropped')
    expect(calls[2]).toContain('Grid: `columns`')
  })

  it('show, and do not throw, on an unbundled page with no process', async () => {
    const code = await bundle('keep')
    expect(code).toContain('process.env.NODE_ENV')
    expect(run(code)).toHaveLength(3)
  })

  it('stay quiet with a real production process and no define (Node, SSR)', async () => {
    const code = await bundle('keep')
    expect(run(code, {process: {env: {NODE_ENV: 'production'}}})).toEqual([])
  })
})

/** Every non-story source file under src, with its comments stripped. The
 *  stripping is a heuristic (a `//` inside a string survives), enough for the
 *  three expressions the check looks for. */
function sources(dir: string): {file: string; code: string}[] {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name)
    if (statSync(file).isDirectory()) return sources(file)
    if (!/\.tsx?$/.test(name) || /\.stories\.tsx?$/.test(name)) return []
    const code = readFileSync(file, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|[^:'"`])\/\/.*$/gm, '$1')
    return [{file: path.relative(src, file), code}]
  })
}

describe('the production check', () => {
  it('is read in one place, in the form every bundler replaces', () => {
    const all = sources(src)
    expect(all.filter(({code}) => /process\.env\?\./.test(code)).map(({file}) => file)).toEqual([])
    expect(all.filter(({code}) => /typeof process\b/.test(code)).map(({file}) => file)).toEqual([])
    expect(
      all.filter(({code}) => code.includes('process.env.NODE_ENV')).map(({file}) => file),
    ).toEqual([path.join('shared', 'isProduction.ts')])
  })
})
