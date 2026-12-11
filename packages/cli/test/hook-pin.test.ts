import {describe, expect, it, vi} from 'vitest'
import {spawn, spawnSync} from 'node:child_process'
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  utimesSync,
  writeFileSync,
} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {
  HOOK_CACHE_PATH,
  HOOK_MIN_CLI,
  HOOK_PIN_LINE,
  HOOK_SCRIPT,
  HOOK_SCRIPT_PATH,
} from '../src/hook-script.js'
import {SKILL_MIN_CLI} from '../src/skill-template.js'
import {FIRST_TOUCH_MIN_CLI} from '../src/commands/hook-user.js'
// @ts-expect-error — a plain .mjs release script, no types
import {firstTouchFloorProblems, pinMajorProblems} from '../scripts/check-pin-major.mjs'

// Every test here starts real processes: sh or dash, then the hook's own
// rm/find/sort/cksum/cat and a stub npx, about ten spawns per run. Measured
// 2026-10-07 at a load average near 95: 1.3-2.2s per test alone, and past
// vitest's 5s default once the push gate runs the whole unit suite in
// parallel. Nothing waits; spawning is slow on a busy machine. The budget
// fits the work instead of failing the gate on load.
vi.setConfig({testTimeout: 30_000})

const src = (f: string) =>
  readFileSync(fileURLToPath(new URL(`../src/${f}`, import.meta.url)), 'utf8')

describe('the CLI floors', () => {
  it('share one major, the hook and the skill', () => {
    expect(HOOK_MIN_CLI.split('.')[0]).toBe(SKILL_MIN_CLI.split('.')[0])
  })

  it('pass the release check for their own major, and fail it for another', () => {
    const hook = src('hook-script.ts')
    const skill = src('skill-template.ts')
    const major = Number(HOOK_MIN_CLI.split('.')[0])
    expect(pinMajorProblems(`${major}.0.0`, hook, skill)).toEqual([])
    expect(pinMajorProblems(`v${major}.9.1`, hook, skill)).toEqual([])
    expect(pinMajorProblems(`${major + 1}.0.0`, hook, skill)).toHaveLength(2)
    // The drift that kept 4.x consumers on 3.x: a floor left a major behind.
    const old = hook.replace(
      `HOOK_MIN_CLI = '${HOOK_MIN_CLI}'`,
      `HOOK_MIN_CLI = '${major - 1}.4.0'`,
    )
    expect(pinMajorProblems(`${major}.0.0`, old, skill)).toEqual([
      expect.stringContaining(`HOOK_MIN_CLI is ^${major - 1}.x`),
    ])
  })

  it('exits non-zero from the command line on a mismatch', () => {
    const script = fileURLToPath(new URL('../scripts/check-pin-major.mjs', import.meta.url))
    const next = `${Number(HOOK_MIN_CLI.split('.')[0]) + 1}.0.0`
    expect(spawnSync('node', [script, next]).status).toBe(1)
    expect(spawnSync('node', [script, FIRST_TOUCH_MIN_CLI]).status).toBe(0)
  })
})

describe('the first-touch floor', () => {
  const read = (p: string) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8')
  const hookUser = src('commands/hook-user.ts')
  const mainRs = read('../../../crates/first-touch/src/main.rs')
  const manifest = read('../greenharness.toml')
  const pin = `@greenharness/greenrack-cli@^${FIRST_TOUCH_MIN_CLI}`

  it('is the one the binary and the grh manifest name', () => {
    expect(firstTouchFloorProblems(FIRST_TOUCH_MIN_CLI, hookUser, mainRs, manifest)).toEqual([])
    expect(mainRs).toContain(`"${pin}"`)
  })

  it('refuses a release below it, and takes one at or above it', () => {
    const [major, minor] = FIRST_TOUCH_MIN_CLI.split('.').map(Number)
    expect(firstTouchFloorProblems(`${major}.${minor - 1}.9`, hookUser, mainRs, manifest)).toEqual([
      expect.stringContaining('FIRST_TOUCH_MIN_CLI'),
    ])
    expect(firstTouchFloorProblems(`v${major}.${minor}.1`, hookUser, mainRs, manifest)).toEqual([])
    expect(firstTouchFloorProblems(`${major + 1}.0.0`, hookUser, mainRs, manifest)).toEqual([])
  })

  it('names a copy left at an older floor', () => {
    const oldRs = mainRs.replace(pin, '@greenharness/greenrack-cli@^7.7.0')
    expect(firstTouchFloorProblems(FIRST_TOUCH_MIN_CLI, hookUser, oldRs, manifest)).toEqual([
      expect.stringContaining('main.rs'),
    ])
    const oldToml = manifest.replace(pin, '@greenharness/greenrack-cli@^7.7.0')
    expect(firstTouchFloorProblems(FIRST_TOUCH_MIN_CLI, hookUser, mainRs, oldToml)).toEqual([
      expect.stringContaining('greenharness.toml'),
    ])
  })
})

/** POSIX sh, and dash when present: consumers run the hook with whatever /bin/sh is. */
const SHELLS = ['sh', ...(existsSync('/bin/dash') ? ['dash'] : [])]

/** A repo with the generated hook and a fake npx that prints `catalog`, nothing, or fails. */
function repo(npx: {catalog: string} | 'fails' | 'empty' | 'no-newline', shell: string) {
  const dir = mkdtempSync(join(tmpdir(), 'greenrack-hook-'))
  mkdirSync(join(dir, '.claude/hooks'), {recursive: true})
  writeFileSync(join(dir, HOOK_SCRIPT_PATH), HOOK_SCRIPT)
  const bin = join(dir, 'bin')
  mkdirSync(bin)
  const body =
    npx === 'fails'
      ? 'exit 1'
      : npx === 'empty'
        ? 'exit 0'
        : npx === 'no-newline'
          ? `case "$*" in *session-start*) printf 'ONE LINE' ;; *) : ;; esac`
          : `case "$*" in *session-start*) printf '%s\\n' ${npx.catalog
              .split('\n')
              .map((l) => `'${l}'`)
              .join(' ')} ;; *) : ;; esac`
  writeFileSync(join(bin, 'npx'), `#!/bin/sh\n${body}\n`)
  chmodSync(join(bin, 'npx'), 0o755)
  const run = () =>
    spawnSync(shell, [HOOK_SCRIPT_PATH], {
      cwd: dir,
      env: {...process.env, PATH: `${bin}:${process.env['PATH']}`},
      encoding: 'utf8',
    })
  return {dir, cache: join(dir, HOOK_CACHE_PATH), run}
}

/** A cache written by a 3.x hook: no pin line, newer than the script. */
function oldCache(cache: string) {
  writeFileSync(cache, 'OLD CATALOG\nold second line\n')
  const later = new Date(Date.now() + 60_000)
  utimesSync(cache, later, later)
}

describe.each(SHELLS)('the session hook cache, under %s', (shell) => {
  it('replaces a 3.x cache with the current catalog, and never prints the pin', () => {
    const r = repo({catalog: 'CATALOG 4.4\nsecond line'}, shell)
    oldCache(r.cache)
    const out = r.run()
    expect(out.stdout.split('\n')[0]).toBe('CATALOG 4.4')
    expect(out.stdout).not.toContain('#greenrack-hook-pin')
    expect(readFileSync(r.cache, 'utf8').split('\n')[0]).toBe(HOOK_PIN_LINE)
  })

  it('keeps the old cache, untouched, when the refresh fails, and says why', () => {
    const r = repo('fails', shell)
    oldCache(r.cache)
    const before = readFileSync(r.cache, 'utf8')
    const out = r.run()
    expect(readFileSync(r.cache, 'utf8')).toBe(before)
    expect(existsSync(`${r.cache}.tmp`)).toBe(false)
    // Printed whole: no catalog line lost to the pin skip.
    expect(out.stdout.startsWith('OLD CATALOG\nold second line')).toBe(true)
    expect(out.stderr).toContain(`npx -y @greenharness/greenrack-cli@^${HOOK_MIN_CLI} hook install`)
  })

  it('leaves no pin-only cache when the first fetch fails', () => {
    const r = repo('fails', shell)
    r.run()
    expect(existsSync(r.cache)).toBe(false)
    expect(existsSync(`${r.cache}.tmp`)).toBe(false)
  })

  it('keeps no pin-only cache when npx succeeds but prints nothing', () => {
    const r = repo('empty', shell)
    r.run()
    expect(existsSync(r.cache)).toBe(false)
    expect(existsSync(`${r.cache}.tmp`)).toBe(false)
  })

  it('keeps a one-line catalog that ends without a newline', () => {
    const r = repo('no-newline', shell)
    const out = r.run()
    expect(out.stdout.startsWith('ONE LINE')).toBe(true)
    expect(readFileSync(r.cache, 'utf8').split('\n')[0]).toBe(HOOK_PIN_LINE)
  })

  it('does not refetch a current cache', () => {
    const r = repo({catalog: 'CATALOG 4.4'}, shell)
    r.run()
    writeFileSync(join(r.dir, 'bin/npx'), '#!/bin/sh\nexit 1\n')
    const out = r.run()
    expect(out.stdout.split('\n')[0]).toBe('CATALOG 4.4')
    expect(out.stderr).toBe('')
  })
})

/**
 * Installs a stub `node_modules/.bin/greenrack` that prints `catalog` for
 * session-start and `doctor` for doctor, and its package.json at `version`
 * (none when `version` is null). Writes each call's arguments to calls.log.
 */
function localCli(dir: string, version: string | null, catalog = 'LOCAL CATALOG') {
  const bin = join(dir, 'node_modules/.bin')
  mkdirSync(bin, {recursive: true})
  writeFileSync(
    join(bin, 'greenrack'),
    `#!/bin/sh\necho "$*" >>"${join(dir, 'calls.log')}"\ncase "$*" in *session-start*) echo '${catalog}' ;; *doctor*) echo 'LOCAL DOCTOR' ;; esac\n`,
  )
  chmodSync(join(bin, 'greenrack'), 0o755)
  const pkg = join(dir, 'node_modules/@greenharness/greenrack-cli')
  mkdirSync(pkg, {recursive: true})
  if (version !== null) {
    writeFileSync(
      join(pkg, 'package.json'),
      `{\n  "name": "@greenharness/greenrack-cli",\n  "version": "${version}",\n  "type": "module"\n}\n`,
    )
  }
}

const [MAJOR, MINOR, PATCH] = HOOK_MIN_CLI.split('.').map(Number)
const doctorKey = (dir: string) => readFileSync(join(dir, `${HOOK_CACHE_PATH}.doctor.key`), 'utf8')

describe.each(SHELLS)('the session hook prefers the local CLI, under %s', (shell) => {
  it('runs node_modules/.bin/greenrack in ^floor, not npx, for the catalog and the doctor', () => {
    const r = repo('fails', shell)
    const version = `${MAJOR}.${MINOR + 5}.0`
    localCli(r.dir, version)
    const out = r.run()
    expect(out.stdout.split('\n')[0]).toBe('LOCAL CATALOG')
    expect(out.stdout).toContain('LOCAL DOCTOR')
    expect(out.stderr).toBe('')
    expect(readFileSync(r.cache, 'utf8').split('\n')[0]).toBe(`${HOOK_PIN_LINE} local ${version}`)
    expect(doctorKey(r.dir).startsWith(`${HOOK_MIN_CLI} local ${version} `)).toBe(true)
    expect(readFileSync(join(r.dir, 'calls.log'), 'utf8')).toBe(
      'hook session-start\ndoctor --session\n',
    )
  })

  it('takes the floor itself', () => {
    const r = repo('fails', shell)
    localCli(r.dir, HOOK_MIN_CLI)
    expect(r.run().stdout.split('\n')[0]).toBe('LOCAL CATALOG')
  })

  it.each([
    ['below the floor', `${MAJOR - 1}.9.9`],
    ['a major above', `${MAJOR + 1}.0.0`],
    ['a prerelease', `${MAJOR}.${MINOR + 1}.0-next.1`],
    ['unreadable', 'latest'],
  ])('falls back to npx when the local version is %s', (_name, version) => {
    const r = repo({catalog: 'NPX CATALOG'}, shell)
    localCli(r.dir, version)
    const out = r.run()
    expect(out.stdout.split('\n')[0]).toBe('NPX CATALOG')
    expect(readFileSync(r.cache, 'utf8').split('\n')[0]).toBe(HOOK_PIN_LINE)
    expect(doctorKey(r.dir).startsWith(`${HOOK_MIN_CLI} `)).toBe(true)
    expect(doctorKey(r.dir)).not.toContain('local')
    expect(existsSync(join(r.dir, 'calls.log'))).toBe(false)
  })

  it('falls back to npx when .bin/greenrack has no package.json beside it', () => {
    const r = repo({catalog: 'NPX CATALOG'}, shell)
    localCli(r.dir, null)
    expect(r.run().stdout.split('\n')[0]).toBe('NPX CATALOG')
    expect(existsSync(join(r.dir, 'calls.log'))).toBe(false)
  })

  it('refetches the catalog and reruns the doctor when the local CLI is upgraded', () => {
    const r = repo('fails', shell)
    localCli(r.dir, `${MAJOR}.${MINOR}.${PATCH}`, 'CATALOG A')
    r.run()
    // Unchanged: served from the cache, nothing run.
    expect(r.run().stdout.split('\n')[0]).toBe('CATALOG A')
    expect(readFileSync(join(r.dir, 'calls.log'), 'utf8').split('\n')).toHaveLength(3)
    const next = `${MAJOR}.${MINOR}.${PATCH + 1}`
    localCli(r.dir, next, 'CATALOG B')
    const out = r.run()
    expect(out.stdout.split('\n')[0]).toBe('CATALOG B')
    expect(readFileSync(r.cache, 'utf8').split('\n')[0]).toBe(`${HOOK_PIN_LINE} local ${next}`)
    expect(doctorKey(r.dir)).toContain(`local ${next} `)
    expect(readFileSync(join(r.dir, 'calls.log'), 'utf8').split('\n')).toHaveLength(5)
  })

  it('kills a hung local CLI at GREENRACK_HOOK_TIMEOUT', () => {
    const r = repo('fails', shell)
    localCli(r.dir, HOOK_MIN_CLI)
    writeFileSync(join(r.dir, 'node_modules/.bin/greenrack'), '#!/bin/sh\nexec sleep 30\n')
    const started = Date.now()
    const out = spawnSync(shell, [HOOK_SCRIPT_PATH], {
      cwd: r.dir,
      env: {
        ...process.env,
        PATH: `${join(r.dir, 'bin')}:${process.env['PATH']}`,
        GREENRACK_HOOK_TIMEOUT: '1',
      },
      encoding: 'utf8',
    })
    expect(Date.now() - started).toBeLessThan(10_000)
    expect(out.status).toBe(0)
    expect(existsSync(r.cache)).toBe(false)
  })
})

describe('the session hook template', () => {
  it('stages both fetches through per-process names', () => {
    expect(HOOK_SCRIPT).toContain('"$cache.tmp.$$"')
    expect(HOOK_SCRIPT).toContain('"$doctor.tmp.$$"')
    expect(HOOK_SCRIPT).not.toMatch(/"\$cache\.tmp"/)
    expect(HOOK_SCRIPT).not.toMatch(/"\$doctor\.tmp"/)
  })
})

const leftovers = (dir: string) =>
  readdirSync(join(dir, '.claude')).filter((f) => f.includes('.tmp.'))
const NO_CACHE_LINE = 'sh .claude/hooks/greenrack-catalog.sh'

describe.each(SHELLS)('the session hook under concurrency and failure, under %s', (shell) => {
  it('serves two simultaneous sessions the whole catalog and leaves a complete cache', async () => {
    const r = repo({catalog: 'L1\nL2\nL3\nL4'}, shell)
    writeFileSync(
      join(r.dir, 'bin/npx'),
      `#!/bin/sh\ncase "$*" in *session-start*) for l in L1 L2 L3 L4; do echo $l; sleep 0.3; done ;; esac\n`,
    )
    const runOne = () =>
      new Promise<string>((resolve) => {
        const child = spawn(shell, [HOOK_SCRIPT_PATH], {
          cwd: r.dir,
          env: {...process.env, PATH: `${join(r.dir, 'bin')}:${process.env['PATH']}`},
        })
        let out = ''
        child.stdout.on('data', (chunk) => (out += chunk))
        child.on('close', () => resolve(out))
      })
    const [first, second] = await Promise.all([runOne(), runOne()])
    expect(first.startsWith('L1\nL2\nL3\nL4\n')).toBe(true)
    expect(second.startsWith('L1\nL2\nL3\nL4\n')).toBe(true)
    expect(readFileSync(r.cache, 'utf8')).toBe(`${HOOK_PIN_LINE}\nL1\nL2\nL3\nL4\n`)
    expect(leftovers(r.dir)).toEqual([])
  })

  it('kills a hung fetch at GREENRACK_HOOK_TIMEOUT and takes the failure branch', () => {
    const r = repo('fails', shell)
    writeFileSync(join(r.dir, 'bin/npx'), '#!/bin/sh\nsleep 30\n')
    const started = Date.now()
    const out = spawnSync(shell, [HOOK_SCRIPT_PATH], {
      cwd: r.dir,
      env: {
        ...process.env,
        PATH: `${join(r.dir, 'bin')}:${process.env['PATH']}`,
        GREENRACK_HOOK_TIMEOUT: '1',
      },
      encoding: 'utf8',
    })
    expect(Date.now() - started).toBeLessThan(10_000)
    expect(existsSync(r.cache)).toBe(false)
    expect(leftovers(r.dir)).toEqual([])
    expect(out.stdout).toBe('')
    expect(out.stderr).toContain(NO_CACHE_LINE)
    expect(out.status).toBe(0)
  })

  it('says one line, naming the command to rerun, when the fetch fails with no cache', () => {
    const r = repo('fails', shell)
    const out = r.run()
    expect(existsSync(r.cache)).toBe(false)
    expect(out.stdout).toBe('')
    expect(out.status).toBe(0)
    expect(out.stderr.trim().split('\n')).toHaveLength(1)
    expect(out.stderr).toContain(NO_CACHE_LINE)
  })

  it('keeps the old cache byte for byte and does not print the no-cache line', () => {
    const r = repo('fails', shell)
    oldCache(r.cache)
    const before = readFileSync(r.cache, 'utf8')
    const out = r.run()
    expect(readFileSync(r.cache, 'utf8')).toBe(before)
    expect(out.stderr).toContain('older CLI')
    expect(out.stderr).not.toContain(NO_CACHE_LINE)
  })
})

/** The catalog is fetched fine; `doctor --session` prints `report` and exits `code`. */
function doctorRepo(shell: string, report: string, code: number) {
  const r = repo({catalog: 'CATALOG'}, shell)
  const setDoctor = (text: string, exit: number) =>
    writeFileSync(
      join(r.dir, 'bin/npx'),
      `#!/bin/sh\ncase "$*" in *session-start*) echo CATALOG ;; *doctor*) ${text ? `printf '%s\\n' '${text}'` : ':'}; exit ${exit} ;; esac\n`,
    )
  setDoctor(report, code)
  const doctorFile = join(r.dir, `${HOOK_CACHE_PATH}.doctor`)
  return {...r, setDoctor, doctorFile, keyFile: `${doctorFile}.key`}
}

describe.each(SHELLS)('the session hook when doctor fails, under %s', (shell) => {
  it('caches a passing report and advances the key', () => {
    const r = doctorRepo(shell, 'GOOD REPORT', 0)
    const out = r.run()
    expect(out.stdout).toContain('GOOD REPORT')
    expect(readFileSync(r.doctorFile, 'utf8')).toBe('GOOD REPORT\n')
    expect(existsSync(r.keyFile)).toBe(true)
  })

  it('replaces the cached report with a failing non-empty one, and leaves the key behind', () => {
    const r = doctorRepo(shell, 'GOOD REPORT', 0)
    r.run()
    const key = readFileSync(r.keyFile, 'utf8')
    // A config edit changes the key, so doctor runs again, and now fails.
    writeFileSync(join(r.dir, 'vite.config.ts'), 'export default {}\n')
    r.setDoctor('FAILING REPORT', 1)
    const out = r.run()
    expect(out.stdout).toContain('FAILING REPORT')
    expect(out.stdout).not.toContain('GOOD REPORT')
    expect(readFileSync(r.doctorFile, 'utf8')).toBe('FAILING REPORT\n')
    // Not advanced: the next session reruns doctor.
    expect(readFileSync(r.keyFile, 'utf8')).toBe(key)
    r.setDoctor('GOOD REPORT 2', 0)
    expect(r.run().stdout).toContain('GOOD REPORT 2')
    expect(readFileSync(r.keyFile, 'utf8')).not.toBe(key)
  })

  it('keeps the last report and warns when doctor fails with no output', () => {
    const r = doctorRepo(shell, 'GOOD REPORT', 0)
    r.run()
    writeFileSync(join(r.dir, 'vite.config.ts'), 'export default {}\n')
    const key = readFileSync(r.keyFile, 'utf8')
    r.setDoctor('', 1)
    const out = r.run()
    expect(readFileSync(r.keyFile, 'utf8')).toBe(key)
    expect(out.stdout).toContain('GOOD REPORT')
    expect(out.stderr).toContain('doctor did not finish')
    expect(leftovers(r.dir)).toEqual([])
  })

  it('does not publish a killed run’s partial output', () => {
    const r = doctorRepo(shell, 'GOOD REPORT', 0)
    r.run()
    writeFileSync(join(r.dir, 'vite.config.ts'), 'export default {}\n')
    r.setDoctor('PARTIAL', 143)
    const out = r.run()
    expect(out.stdout).toContain('GOOD REPORT')
    expect(out.stdout).not.toContain('PARTIAL')
    expect(out.stderr).toContain('doctor did not finish')
  })
})

describe.each(SHELLS)('the doctor warning beside a quiet catalog refresh, under %s', (shell) => {
  it('is printed when the catalog cache is stale but its pin matches and the refresh fails', () => {
    const r = doctorRepo(shell, 'GOOD REPORT', 0)
    r.run()
    // Older than the script, pin intact: the refetch fails without a line of its own.
    const staleTime = new Date(Date.now() - 24 * 3_600_000)
    utimesSync(r.cache, staleTime, staleTime)
    writeFileSync(join(r.dir, 'vite.config.ts'), 'export default {}\n')
    writeFileSync(
      join(r.dir, 'bin/npx'),
      `#!/bin/sh\necho "$*" >>"${join(r.dir, 'npx.log')}"\nexit 1\n`,
    )
    const out = r.run()
    expect(readFileSync(join(r.dir, 'npx.log'), 'utf8')).toContain('session-start')
    expect(out.stderr).not.toContain('could not be refreshed')
    expect(out.stderr).toContain('doctor did not finish')
    expect(out.stdout).toContain('GOOD REPORT')
  })
})
