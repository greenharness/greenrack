import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname, join, resolve} from 'node:path'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import {loadRegistry} from '../src/registry.js'
import {buildCanvas, TOKENS_END, TOKENS_START} from '../src/commands/mockup.js'
import {
  pidFilePath,
  runMockupServe,
  startMockupServe,
  stopMockupServe,
  type ServeHandle,
} from '../src/commands/mockup-serve.js'

const registry = loadRegistry()
const build = (artboards: {file: string; html: string}[], options: {title: string}) =>
  buildCanvas(registry, artboards, options)

const clean = (label: string) => `<style>
${TOKENS_START}
:root { --gr-color-bg: #0f0f0f; --gr-spacing-md: 16px; }
${TOKENS_END}
body { background: var(--gr-color-bg); padding: var(--gr-spacing-md); }
</style>
<div data-gr="Button variant=primary">${label}</div>`

const dirty = `<style>
${TOKENS_START}
:root { --gr-color-bg: #0f0f0f; }
${TOKENS_END}
body { color: #123456; }
</style>
<div data-gr="Button">x</div>`

/** Polls until `check` holds or a generous deadline passes: a bound, not a delay the test depends on. */
async function until(check: () => Promise<boolean> | boolean, ms = 5000): Promise<void> {
  const deadline = Date.now() + ms
  while (Date.now() < deadline) {
    if (await check()) return
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
  throw new Error('condition not met before the deadline')
}

describe('mockup serve', () => {
  let root: string
  let state: string
  let handle: ServeHandle | undefined

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'gr-serve-'))
    state = join(root, 'state')
    mkdirSync(join(root, 'screen'))
    writeFileSync(join(root, 'screen', 'Main.dc.html'), clean('Save'))
  })
  afterEach(async () => {
    await handle?.close()
    handle = undefined
    rmSync(root, {recursive: true, force: true})
  })

  async function start(idleMinutes = 30): Promise<ServeHandle> {
    const started = await startMockupServe({
      dir: 'screen',
      cwd: root,
      build,
      lan: false,
      port: 0,
      idleMinutes,
      stateDir: state,
    })
    if (started.kind !== 'started') throw new Error(started.result.text)
    handle = started.handle
    return handle
  }

  const url = (h: ServeHandle, path = '') => `http://127.0.0.1:${h.port}/${h.token}/${path}`

  it('serves the canvas at the token URL, 404 elsewhere, GET and HEAD only', async () => {
    const h = await start()
    expect(h.token.length).toBeGreaterThanOrEqual(22)
    expect(h.host).toBe('127.0.0.1')
    const ok = await fetch(url(h))
    expect(ok.status).toBe(200)
    const body = await ok.text()
    expect(body).toContain('Main.dc.html')
    expect(body).toContain('EventSource')
    expect((await fetch(url(h), {method: 'HEAD'})).status).toBe(200)
    expect((await fetch(`http://127.0.0.1:${h.port}/wrong/`)).status).toBe(404)
    expect((await fetch(`http://127.0.0.1:${h.port}/`)).status).toBe(404)
    expect((await fetch(url(h, 'canvas.html'))).status).toBe(404)
    expect((await fetch(url(h), {method: 'POST'})).status).toBe(405)
    expect(readFileSync(join(root, 'screen', 'canvas.html'), 'utf8')).toContain('Main.dc.html')
  })

  it('rebuilds after an artboard edit and tells the page to reload', async () => {
    const h = await start()
    const events = await fetch(url(h, 'events'))
    expect(events.headers.get('content-type')).toContain('text/event-stream')
    const reader = events.body!.getReader()
    writeFileSync(join(root, 'screen', 'Tree.dc.html'), clean('Tree'))
    let seen = ''
    await until(async () => {
      seen += new TextDecoder().decode((await reader.read()).value)
      return seen.includes('data: reload')
    })
    expect(await (await fetch(url(h))).text()).toContain('Tree.dc.html')
    expect(readFileSync(join(root, 'screen', 'canvas.html'), 'utf8')).toContain('Tree.dc.html')
    await reader.cancel()
  })

  it('lists the findings instead of the canvas while an artboard fails the check', async () => {
    writeFileSync(join(root, 'screen', 'Bad.dc.html'), dirty)
    const h = await start()
    const body = await (await fetch(url(h))).text()
    expect(body).toContain('raw-color')
    expect(body).toContain('Bad.dc.html')
    expect(body).not.toContain('<iframe')
  })

  it('refuses a directory with no artboard', async () => {
    mkdirSync(join(root, 'empty'))
    const started = await startMockupServe({
      dir: 'empty',
      cwd: root,
      build,
      lan: false,
      port: 0,
      idleMinutes: 1,
      stateDir: state,
    })
    expect(started.kind).toBe('refused')
    if (started.kind === 'refused') expect(started.result.exitCode).toBe(2)
  })

  it('exits after the idle timeout', async () => {
    const h = await start(0.004)
    await h.closed
    await expect(fetch(url(h))).rejects.toThrow()
  })

  it('--stop stops the server serving the directory, and reports when none runs', async () => {
    const h = await start()
    const stopped = await stopMockupServe({
      dir: 'screen',
      cwd: root,
      stateDir: state,
      signal: () => void h.close(),
    })
    expect(stopped.text).toContain(`stopped pid ${h.pid}`)
    await h.closed
    const again = await stopMockupServe({dir: 'screen', cwd: root, stateDir: state})
    expect(again.text).toContain('no server running')
    expect(again.exitCode).toBeUndefined()
  })

  it('--stop never signals a pid whose server does not answer as ours', async () => {
    const pidFile = pidFilePath(resolve(root, 'screen'), state)
    mkdirSync(dirname(pidFile), {recursive: true})
    // A stale record: a live pid (this test process) behind a port nothing serves.
    writeFileSync(pidFile, JSON.stringify({pid: process.pid, dir: root, port: 1, token: 'x'}))
    const signalled: number[] = []
    const stopped = await stopMockupServe({
      dir: 'screen',
      cwd: root,
      stateDir: state,
      signal: (pid) => void signalled.push(pid),
    })
    expect(signalled).toEqual([])
    expect(stopped.text).toContain('no server running')
    expect(existsSync(pidFile)).toBe(false)
  })

  it('runMockupServe validates its flags and prints one line', async () => {
    expect(
      (await runMockupServe(build, ['screen'], {cwd: root, stateDir: state, idle: '100000'}))
        .exitCode,
    ).toBe(2)
    expect((await runMockupServe(build, [], {cwd: root, stateDir: state})).exitCode).toBe(2)
    expect(
      (await runMockupServe(build, ['screen'], {cwd: root, stateDir: state, port: 'x'})).exitCode,
    ).toBe(2)
    expect(
      (await runMockupServe(build, ['screen'], {cwd: root, stateDir: state, idle: '0'})).exitCode,
    ).toBe(2)
    const stop = await runMockupServe(build, ['screen'], {cwd: root, stateDir: state, stop: true})
    expect(stop.text).toContain('no server running')
  })
})
