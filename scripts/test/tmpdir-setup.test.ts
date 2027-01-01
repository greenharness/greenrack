import {execFileSync, spawnSync} from 'node:child_process'
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {useOwnTmpdir} from './tmpdir-setup'

const scratch = () => mkdtempSync(path.join(tmpdir(), 'tmpdir-setup-'))
const url = pathToFileURL(path.resolve(import.meta.dirname, 'tmpdir-setup.ts')).href

describe.skipIf(process.platform === 'win32')('the run has a TMPDIR of its own', () => {
  const {TMPDIR: outer} = process.env
  const {exitCode} = process
  afterEach(() => {
    if (outer === undefined) delete process.env.TMPDIR
    else process.env.TMPDIR = outer
    process.exitCode = exitCode
    vi.restoreAllMocks()
  })

  it('is what the tests of this run write to', () => {
    expect(path.basename(tmpdir())).toMatch(/^c\d+\.\d+$/)
  })

  it('holds the modules vitest transformed for this run', () => {
    const own = tmpdir()
    // Without the config call, `tmpdir()` is the outer TMPDIR, which holds `<id>/ssr` too.
    expect(path.basename(own)).toMatch(/^c\d+\.\d+$/)
    expect(readdirSync(own).filter((id) => existsSync(path.join(own, id, 'ssr')))).not.toEqual([])
  })

  it('is made once for two instances of the module, and removed at exit', () => {
    const root = scratch()
    const child = `
      import {existsSync, writeFileSync} from 'node:fs'
      const listeners = process.listenerCount('exit')
      const first = await import(${JSON.stringify(`${url}?first`)})
      const second = await import(${JSON.stringify(`${url}?second`)})
      first.ownTmpdirForThisProcess()
      const own = process.env.TMPDIR
      writeFileSync(own + '/marker', '')
      second.ownTmpdirForThisProcess()
      console.log(JSON.stringify({
        distinct: first !== second,
        own,
        after: process.env.TMPDIR,
        marker: existsSync(own + '/marker'),
        added: process.listenerCount('exit') - listeners,
      }))
    `
    try {
      const said = execFileSync(
        process.execPath,
        ['--no-warnings', '--input-type=module', '-e', child],
        {
          env: {...process.env, TMPDIR: root},
          encoding: 'utf8',
          timeout: 30_000,
        },
      )
      const {own, after, ...seen} = JSON.parse(said) as {
        distinct: boolean
        own: string
        after: string
        marker: boolean
        added: number
      }
      expect(seen).toEqual({distinct: true, marker: true, added: 1})
      expect(after).toBe(own)
      expect(path.dirname(own)).toBe(root)
      expect(readdirSync(root)).toEqual([])
    } finally {
      rmSync(root, {recursive: true, force: true})
    }
  })

  it('says which root it cannot use, and what to try', () => {
    const missing = path.join(scratch(), 'missing')
    const child = `
      const {ownTmpdirForThisProcess} = await import(${JSON.stringify(url)})
      try {
        ownTmpdirForThisProcess()
      } catch (error) {
        console.log(JSON.stringify({message: error.message, cause: error.cause !== undefined}))
      }
    `
    const said = execFileSync(
      process.execPath,
      ['--no-warnings', '--input-type=module', '-e', child],
      {
        env: {...process.env, TMPDIR: missing},
        encoding: 'utf8',
        timeout: 30_000,
      },
    )
    const {message, cause} = JSON.parse(said) as {message: string; cause: boolean}
    expect(message).toContain(`tmpdir-setup: cannot set up a directory under ${missing}.`)
    expect(message).toContain('run again with `TMPDIR=/tmp`')
    expect(message).not.toContain('test:unit')
    expect(cause).toBe(true)
  })

  it('is removed at teardown, unreadable directories included', () => {
    const root = scratch()
    const teardown = useOwnTmpdir(root)
    const closed = path.join(tmpdir(), 'closed')
    mkdirSync(closed)
    writeFileSync(path.join(closed, 'file'), 'x')
    chmodSync(closed, 0o000)
    expect(readdirSync(root)).toHaveLength(1)

    teardown()
    expect(readdirSync(root)).toEqual([])
    expect(process.env.TMPDIR).toBe(outer)
    expect(process.exitCode).toBe(exitCode)
  })

  it('removes what a dead run of this host left, and nothing else', () => {
    const root = scratch()
    const first = useOwnTmpdir(root)
    const host = path.basename(tmpdir()).split('.')[0]
    first()
    const gone = spawnSync('true').pid
    const kept = [`${host}.${process.ppid}`, `${host}9.${gone}`, 'notes']
    for (const name of [`${host}.${gone}`, ...kept]) mkdirSync(path.join(root, name))

    useOwnTmpdir(root)()
    expect(readdirSync(root).sort()).toEqual(kept.sort())
  })

  it('starts empty when a killed run had the same pid', () => {
    const root = scratch()
    const first = useOwnTmpdir(root)
    const own = tmpdir()
    first()
    mkdirSync(path.join(own, 'left'), {recursive: true})

    const teardown = useOwnTmpdir(root)
    expect(readdirSync(own)).toEqual([])
    teardown()
    expect(readdirSync(root)).toEqual([])
  })

  // Root removes from a read-only directory all the same.
  it.skipIf(process.getuid?.() === 0)('fails the run when it cannot be removed', () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => {})
    const root = scratch()
    const teardown = useOwnTmpdir(root)
    const own = tmpdir()
    chmodSync(root, 0o500)
    teardown()
    chmodSync(root, 0o700)

    expect(process.exitCode).toBe(1)
    expect(said.mock.calls.join()).toContain(`lsof +D ${own}`)
    expect(said.mock.calls.join()).toContain('the run is marked failed (exit 1)')
  })

  it.skipIf(process.getuid?.() === 0)('keeps the exit code of an interrupted run', () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => {})
    const root = scratch()
    const teardown = useOwnTmpdir(root)
    const own = tmpdir()
    process.exitCode = 130
    chmodSync(root, 0o500)
    teardown()
    chmodSync(root, 0o700)

    expect(process.exitCode).toBe(130)
    expect(said.mock.calls.join()).toContain(own)
    expect(said.mock.calls.join()).not.toContain('marked failed')
  })

  it('names its directories as scripts/test-tmpdir.sh does', () => {
    const root = scratch()
    const teardown = useOwnTmpdir(root)
    const host = path.basename(tmpdir()).split('.')[0]
    teardown()
    const script = path.resolve(import.meta.dirname, '../test-tmpdir.sh')
    const deps = path.join(root, 'deps')
    mkdirSync(deps)
    symlinkSync('/bin/sh', path.join(deps, 'fake'))
    const own = execFileSync(script, [path.join(deps, 'fake'), '-c', 'basename "$TMPDIR"'], {
      env: {...process.env, TMPDIR: root},
      encoding: 'utf8',
    })
    expect(own.split('.')[0]).toBe(host)
  })
})
