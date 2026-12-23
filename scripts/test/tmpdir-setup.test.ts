import {execFileSync, spawnSync} from 'node:child_process'
import {chmodSync, mkdirSync, mkdtempSync, readdirSync, symlinkSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {useOwnTmpdir} from './tmpdir-setup'

const scratch = () => mkdtempSync(path.join(tmpdir(), 'tmpdir-setup-'))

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
    expect(said.mock.calls.join()).toContain(own)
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
