// Gives a vitest run a TMPDIR of its own and removes it when the run ends, as
// `scripts/test-tmpdir.sh` does for cargo: the same root and the same names,
// so either one removes what a killed run of the other left.
import {execFileSync} from 'node:child_process'
import {existsSync, mkdirSync, readdirSync, rmSync} from 'node:fs'
import {hostname} from 'node:os'
import path from 'node:path'

const NAME = /^(c\d+)\.(\d+)$/
const OWNED = Symbol.for('greenrack.tmpdir-setup.owned')

/** The number `uname -n | cksum` gives, modulo 100000: the script's host key. */
function hostKey(): string {
  const sum = execFileSync('cksum', {input: `${hostname()}\n`, encoding: 'utf8'})
  return `c${Number(sum.split(' ')[0]) % 100000}`
}

function isGone(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return false
  } catch (error) {
    // Anything else, a refused permission included, means it may be alive.
    return (error as NodeJS.ErrnoException).code === 'ESRCH'
  }
}

/** Removes `dir` whatever its permissions; false when it is still there. */
function remove(dir: string): boolean {
  try {
    rmSync(dir, {recursive: true, force: true, maxRetries: 5, retryDelay: 200})
  } catch {
    try {
      execFileSync('chmod', ['-R', 'u+rwx', dir], {stdio: 'ignore', timeout: 30_000})
      rmSync(dir, {recursive: true, force: true})
    } catch {
      // Reported by the caller, which sees that `dir` is still there.
    }
  }
  return !existsSync(dir)
}

/** macOS's per-user temp root is traded for /tmp, as in the script. */
function rootOf(base: string): string {
  return /^(\/private)?\/var\/folders\//.test(base) ? '/tmp' : base
}

/** Points TMPDIR at a new directory under `base`; the result removes it. */
export function useOwnTmpdir(base: string): () => void {
  const root = rootOf(base)
  const host = hostKey()
  for (const entry of readdirSync(root)) {
    const [, owner, pid] = NAME.exec(entry) ?? []
    if (owner !== host || !isGone(Number(pid))) continue
    if (!remove(path.join(root, entry))) {
      console.error(`tmpdir-setup: cannot remove ${path.join(root, entry)}, left by a killed run`)
    }
  }

  const own = path.join(root, `${host}.${process.pid}`)
  // A killed run can have had this pid; `isGone` then says it is alive.
  if (!remove(own)) {
    throw new Error(
      `tmpdir-setup: cannot remove ${own}, left by a killed run with this pid.\n` +
        `tmpdir-setup: \`ls -ld ${own}\` shows its owner and mode.`,
    )
  }
  mkdirSync(own, {mode: 0o700})
  const before = process.env.TMPDIR
  process.env.TMPDIR = own
  return () => {
    if (before === undefined) delete process.env.TMPDIR
    else process.env.TMPDIR = before
    if (remove(own)) return
    // 130 and 143 already say the run failed, and why.
    const marks = !process.exitCode
    process.exitCode ||= 1
    console.error(
      `tmpdir-setup: the run is over, but ${own} cannot be removed.\n` +
        `tmpdir-setup: \`lsof +D ${own}\` shows what holds it,\n` +
        `tmpdir-setup: \`ls -ld ${own}\` its owner and mode.` +
        (marks ? '\ntmpdir-setup: the run is marked failed (exit 1) for that reason.' : ''),
    )
  }
}

/**
 * Called at config load, before vitest picks where each project writes. The
 * mark is on `globalThis` because the config is evaluated twice in one process.
 */
export function ownTmpdirForThisProcess(): void {
  const shared = globalThis as {[OWNED]?: true}
  // Windows keeps its own temp directory: no script and no `chmod` there.
  if (process.platform === 'win32' || shared[OWNED]) return
  // `||`: an empty TMPDIR counts as unset, as in the script.
  const base = process.env.TMPDIR || '/tmp'
  try {
    process.on('exit', useOwnTmpdir(base))
  } catch (error) {
    // Our own message (a left directory) already names the path and the next step.
    if (error instanceof Error && error.message.startsWith('tmpdir-setup:')) throw error
    const root = rootOf(base)
    // `cause` is set by hand: the lib is ES2020, whose Error takes no options.
    throw Object.assign(
      new Error(
        `tmpdir-setup: cannot set up a directory under ${root}. ` +
          'Check that it exists and is writable' +
          (root === '/tmp' ? '.' : ', or run again with `TMPDIR=/tmp`.') +
          `\n${String(error)}`,
      ),
      {cause: error},
    )
  }
  shared[OWNED] = true
}
