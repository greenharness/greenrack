import {createHash, randomBytes, timingSafeEqual} from 'node:crypto'
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  watch,
  writeFileSync,
  existsSync,
  type FSWatcher,
} from 'node:fs'
import {createServer, type IncomingMessage, type Server, type ServerResponse} from 'node:http'
import {networkInterfaces, tmpdir} from 'node:os'
import {basename, join, resolve} from 'node:path'
import type {CommandResult} from './lookup.js'

/*
 * greenrack mockup serve — the review canvas on a short-lived local server.
 *
 * The page is served at /<token>/ and nowhere else; the token is the only
 * credential, so the server binds the loopback interface unless --lan asks for
 * the network. It serves the built canvas page and an event stream that tells
 * the page to reload, and reads nothing from disk to answer a request.
 */

const ARTBOARD_SUFFIX = '.dc.html'
const TOKEN_BYTES = 24
const REBUILD_DEBOUNCE_MS = 120
const DEFAULT_IDLE_MINUTES = 30
/** A day: well under setTimeout's 2^31 ms ceiling, past which Node fires at once. */
const MAX_IDLE_MINUTES = 24 * 60
const ALIVE_TIMEOUT_MS = 1000
const STOP_WAIT_MS = 5000

export interface ServeArtboard {
  file: string
  html: string
}

export interface ServeFinding {
  file: string
  line: number
  rule: string
  message: string
}

/** The canvas builder the server calls on every rebuild; the command layer supplies it. */
export type BuildCanvasPage = (
  artboards: ServeArtboard[],
  options: {title: string},
) => {html: string | null; findings: ServeFinding[]}

export interface ServeOptions {
  /** Directory holding the *.dc.html artboards. */
  dir: string
  cwd: string
  build: BuildCanvasPage
  /** Bind 0.0.0.0 instead of 127.0.0.1. */
  lan: boolean
  /** 0 asks the OS for a free port. */
  port: number
  idleMinutes: number
  /** Where pid files live; the OS temp directory unless a test says otherwise. */
  stateDir?: string
}

export interface ServeHandle {
  token: string
  port: number
  host: string
  pid: number
  urls: string[]
  idleMinutes: number
  /** Resolves once the server has fully stopped. */
  closed: Promise<void>
  close(): Promise<void>
  /** The page as currently served (for tests and the printed line). */
  currentPage(): string
}

export type ServeStart =
  | {kind: 'started'; handle: ServeHandle}
  | {kind: 'refused'; result: CommandResult}

const usage = (text: string): CommandResult => ({
  text,
  data: {kind: 'usage-error'},
  exitCode: 2,
})

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const RELOAD_SCRIPT = `<script>
new EventSource('events').onmessage = () => location.reload()
</script>`

function withReload(html: string): string {
  return html.includes('</body>')
    ? html.replace('</body>', `${RELOAD_SCRIPT}\n</body>`)
    : html + RELOAD_SCRIPT
}

function findingsPage(title: string, findings: ServeFinding[]): string {
  const items = findings
    .map(
      (f) =>
        `<li><code>${escapeHtml(f.file)}:${f.line}</code> ${escapeHtml(f.rule)}: ${escapeHtml(f.message)}</li>`,
    )
    .join('\n')
  return withReload(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
:root { color-scheme: light dark; }
body { margin: 16px; font: 14px/1.5 system-ui, sans-serif; }
li { margin: 4px 0; }
</style>
</head>
<body>
<h1>${escapeHtml(title)}</h1>
<p>${findings.length} finding(s): fix them and this page rebuilds the canvas.</p>
<ul>
${items}
</ul>
</body>
</html>
`)
}

function readArtboards(abs: string, dir: string): ServeArtboard[] {
  return readdirSync(abs)
    .filter((name) => name.endsWith(ARTBOARD_SUFFIX))
    .sort()
    .map((name) => ({file: join(dir, name), html: readFileSync(join(abs, name), 'utf8')}))
}

export function pidFilePath(
  abs: string,
  stateDir: string = join(tmpdir(), 'greenrack-mockup-serve'),
) {
  const key = createHash('sha256').update(abs).digest('hex').slice(0, 16)
  return join(stateDir, `${key}.json`)
}

interface PidRecord {
  pid: number
  dir: string
  port: number
  token: string
}

function readPidRecord(file: string): PidRecord | null {
  try {
    // Another user's file in a shared temp directory is not ours to trust.
    if (typeof process.getuid === 'function' && statSync(file).uid !== process.getuid()) return null
    const parsed = JSON.parse(readFileSync(file, 'utf8')) as Partial<PidRecord>
    return Number.isSafeInteger(parsed.pid) &&
      (parsed.pid as number) > 0 &&
      typeof parsed.dir === 'string' &&
      Number.isSafeInteger(parsed.port) &&
      typeof parsed.token === 'string'
      ? {pid: parsed.pid!, dir: parsed.dir, port: parsed.port!, token: parsed.token}
      : null
  } catch {
    return null
  }
}

/**
 * Whether the recorded server still runs: it must answer its own alive URL
 * with its pid. A pid alone is not enough, since after a crash or a reboot the
 * number may belong to an unrelated process that must never be signalled.
 */
async function isOurs(record: PidRecord): Promise<boolean> {
  try {
    const response = await fetch(`http://127.0.0.1:${record.port}/${record.token}/alive`, {
      signal: AbortSignal.timeout(ALIVE_TIMEOUT_MS),
    })
    return response.ok && (await response.text()).trim() === String(record.pid)
  } catch {
    return false
  }
}

function sameToken(candidate: string, token: string): boolean {
  const a = Buffer.from(candidate)
  const b = Buffer.from(token)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function lanUrls(port: number, token: string): string[] {
  return Object.values(networkInterfaces())
    .flatMap((entries) => entries ?? [])
    .filter((entry) => entry.family === 'IPv4' && !entry.internal)
    .map((entry) => `http://${entry.address}:${port}/${token}/`)
}

export async function startMockupServe(options: ServeOptions): Promise<ServeStart> {
  const abs = resolve(options.cwd, options.dir)
  if (!existsSync(abs) || !statSync(abs).isDirectory()) {
    return {
      kind: 'refused',
      result: usage(`greenrack mockup serve: ${options.dir} is not a directory`),
    }
  }
  if (readArtboards(abs, options.dir).length === 0) {
    return {
      kind: 'refused',
      result: usage(`greenrack mockup serve: no *${ARTBOARD_SUFFIX} in ${options.dir}`),
    }
  }
  const pidFile = pidFilePath(abs, options.stateDir)
  const existing = readPidRecord(pidFile)
  if (existing && (await isOurs(existing))) {
    return {
      kind: 'refused',
      result: {
        text: `greenrack mockup serve: pid ${existing.pid} already serves ${options.dir} — stop it with: greenrack mockup serve --stop ${options.dir}`,
        data: {kind: 'already-running', pid: existing.pid},
        exitCode: 1,
      },
    }
  }

  const title = `${basename(abs)} directions`
  const token = randomBytes(TOKEN_BYTES).toString('base64url')
  const base = `/${token}/`
  let page = ''
  const clients = new Set<ServerResponse>()

  const rebuild = (): void => {
    const artboards = readArtboards(abs, options.dir)
    if (artboards.length === 0) {
      page = findingsPage(title, [
        {file: options.dir, line: 0, rule: 'no-artboards', message: `no *${ARTBOARD_SUFFIX} left`},
      ])
      return
    }
    const {html, findings} = options.build(artboards, {title})
    if (html === null) {
      page = findingsPage(title, findings)
      return
    }
    writeFileSync(join(abs, 'canvas.html'), html, 'utf8')
    page = withReload(html)
  }
  rebuild()

  let idleTimer: NodeJS.Timeout | undefined
  const idleMs = options.idleMinutes * 60_000
  const touch = (): void => {
    clearTimeout(idleTimer)
    idleTimer = setTimeout(() => void close(), idleMs)
  }

  const send = (
    request: IncomingMessage,
    response: ServerResponse,
    status: number,
    type: string,
    body: string,
  ): void => {
    response.writeHead(status, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    })
    response.end(request.method === 'HEAD' ? undefined : body)
  }

  const server: Server = createServer((request, response) => {
    const path = (request.url ?? '').split('?')[0] ?? ''
    const match = /^\/([^/]+)\/(events|alive)?$/.exec(path)
    if (!match || !sameToken(match[1]!, token)) {
      // Only a request carrying the token counts as use, so a scanner on the
      // network cannot keep the server past its idle limit.
      send(request, response, 404, 'text/plain; charset=utf-8', 'not found\n')
      return
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.setHeader('Allow', 'GET, HEAD')
      send(request, response, 405, 'text/plain; charset=utf-8', 'method not allowed\n')
      return
    }
    touch()
    const route = match[2]
    if (route === undefined) {
      send(request, response, 200, 'text/html; charset=utf-8', page)
      return
    }
    if (route === 'alive') {
      send(request, response, 200, 'text/plain; charset=utf-8', `${process.pid}\n`)
      return
    }
    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive',
    })
    if (request.method === 'HEAD') {
      response.end()
      return
    }
    response.write(': connected\n\n')
    clients.add(response)
    response.on('close', () => clients.delete(response))
  })

  let debounce: NodeJS.Timeout | undefined
  const watcher: FSWatcher = watch(abs, (_event, name) => {
    if (name !== null && !String(name).endsWith(ARTBOARD_SUFFIX)) return
    clearTimeout(debounce)
    debounce = setTimeout(() => {
      try {
        rebuild()
      } catch (error) {
        page = findingsPage(title, [
          {
            file: options.dir,
            line: 0,
            rule: 'read-error',
            message: error instanceof Error ? error.message : String(error),
          },
        ])
      }
      for (const client of clients) client.write('data: reload\n\n')
    }, REBUILD_DEBOUNCE_MS)
  })

  const host = options.lan ? '0.0.0.0' : '127.0.0.1'
  try {
    await new Promise<void>((resolveListen, rejectListen) => {
      server.once('error', rejectListen)
      server.listen(options.port, host, () => {
        server.off('error', rejectListen)
        resolveListen()
      })
    })
  } catch (error) {
    watcher.close()
    return {
      kind: 'refused',
      result: {
        text: `greenrack mockup serve: cannot listen on ${host}:${options.port}: ${error instanceof Error ? error.message : String(error)}`,
        data: {kind: 'listen-failed'},
        exitCode: 1,
      },
    }
  }
  const address = server.address()
  const port = typeof address === 'object' && address ? address.port : options.port
  mkdirSync(join(pidFile, '..'), {recursive: true, mode: 0o700})
  writeFileSync(pidFile, JSON.stringify({pid: process.pid, dir: abs, port, token}), {
    encoding: 'utf8',
    mode: 0o600,
  })
  touch()

  let closing: Promise<void> | undefined
  function close(): Promise<void> {
    closing ??= new Promise<void>((resolveClose) => {
      clearTimeout(idleTimer)
      clearTimeout(debounce)
      watcher.close()
      for (const client of clients) client.end()
      clients.clear()
      rmSync(pidFile, {force: true})
      server.close(() => resolveClose())
      server.closeAllConnections()
    })
    return closing
  }

  const urls = [`http://127.0.0.1:${port}${base}`, ...(options.lan ? lanUrls(port, token) : [])]
  return {
    kind: 'started',
    handle: {
      token,
      port,
      host,
      pid: process.pid,
      urls,
      idleMinutes: options.idleMinutes,
      closed: new Promise<void>((resolveClosed) => server.once('close', () => resolveClosed())),
      close,
      currentPage: () => page,
    },
  }
}

export interface StopOptions {
  dir: string
  cwd: string
  stateDir?: string
  /** Sends the stop signal; process.kill by default. */
  signal?: (pid: number) => void
}

/** Stops the server serving `dir`, through its pid file. Reports when none runs. */
export async function stopMockupServe(options: StopOptions): Promise<CommandResult> {
  const abs = resolve(options.cwd, options.dir)
  const pidFile = pidFilePath(abs, options.stateDir)
  const record = readPidRecord(pidFile)
  if (!record || !(await isOurs(record))) {
    rmSync(pidFile, {force: true})
    return {
      text: `greenrack mockup serve: no server running for ${options.dir}`,
      data: {kind: 'not-running', dir: options.dir},
    }
  }
  const signal = options.signal ?? ((pid: number) => process.kill(pid, 'SIGTERM'))
  signal(record.pid)
  const deadline = Date.now() + STOP_WAIT_MS
  while (existsSync(pidFile) && Date.now() < deadline) {
    await new Promise((resolveWait) => setTimeout(resolveWait, 25))
  }
  if (await isOurs(record)) {
    return {
      text: `greenrack mockup serve: pid ${record.pid} still serves ${options.dir} after ${STOP_WAIT_MS / 1000} s; kill it by hand`,
      data: {kind: 'still-running', pid: record.pid, dir: options.dir},
      exitCode: 1,
    }
  }
  rmSync(pidFile, {force: true})
  return {
    text: `greenrack mockup serve: stopped pid ${record.pid} serving ${options.dir}`,
    data: {kind: 'stopped', pid: record.pid, dir: options.dir},
  }
}

export interface RunServeOptions {
  cwd?: string
  port?: string
  idle?: string
  lan?: boolean
  stop?: boolean
  stateDir?: string
}

/** Parses a non-negative integer flag; null when it is not one. */
const parseCount = (value: string): number | null => (/^\d+$/.test(value) ? Number(value) : null)

/** The `mockup serve` command: starts, prints one line, and resolves when the server has stopped. */
export async function runMockupServe(
  build: BuildCanvasPage,
  rest: string[],
  options: RunServeOptions,
): Promise<CommandResult> {
  const cwd = options.cwd ?? process.cwd()
  if (rest.length !== 1) {
    return usage('greenrack mockup serve: give one directory (or --stop <dir>)')
  }
  const dir = rest[0]!
  if (options.stop) {
    return stopMockupServe({dir, cwd, stateDir: options.stateDir})
  }
  const port = options.port === undefined ? 0 : parseCount(options.port)
  if (port === null || port > 65535) {
    return usage(`greenrack mockup serve: --port must be 0-65535, got "${options.port}"`)
  }
  const idleMinutes = options.idle === undefined ? DEFAULT_IDLE_MINUTES : Number(options.idle)
  if (!Number.isFinite(idleMinutes) || idleMinutes <= 0 || idleMinutes > MAX_IDLE_MINUTES) {
    return usage(
      `greenrack mockup serve: --idle must be a number of minutes above 0 and at most ${MAX_IDLE_MINUTES}, got "${options.idle}"`,
    )
  }
  const started = await startMockupServe({
    dir,
    cwd,
    build,
    lan: options.lan === true,
    port,
    idleMinutes,
    stateDir: options.stateDir,
  })
  if (started.kind === 'refused') return started.result
  const {handle} = started
  let exitCode = 0
  const onSignal = (signal: NodeJS.Signals, code: number) => () => {
    exitCode = code
    process.stderr.write(`greenrack mockup serve: ${signal}, stopping\n`)
    void handle.close()
  }
  process.once('SIGINT', onSignal('SIGINT', 130))
  process.once('SIGTERM', onSignal('SIGTERM', 0))
  process.stdout.write(
    `greenrack mockup serve: ${handle.urls.join(' ')} · pid ${handle.pid} · exits after ${handle.idleMinutes} min idle · stop: greenrack mockup serve --stop ${dir}\n`,
  )
  await handle.closed
  return {text: '', data: {kind: 'closed', pid: handle.pid, dir}, exitCode}
}
