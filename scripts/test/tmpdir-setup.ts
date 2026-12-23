// Gives a vitest run a TMPDIR of its own and removes it when the run ends, as
// `scripts/test-tmpdir.sh` does for cargo: the same root and the same names,
// so either one removes what a killed run of the other left.
import {execFileSync} from 'node:child_process'
import {existsSync, mkdirSync, readdirSync, rmSync} from 'node:fs'
import {hostname} from 'node:os'
import path from 'node:path'

const NAME = /^(c\d+)\.(\d+)$/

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
      execFileSync('chmod', ['-R', 'u+rwx', dir], {stdio: 'ignore'})
      rmSync(dir, {recursive: true, force: true})
    } catch {
      // Reported by the caller, which sees that `dir` is still there.
    }
  }
  return !existsSync(dir)
}

/** Points TMPDIR at a new directory under `base`; the result removes it. */
export function useOwnTmpdir(base: string): () => void {
  const root = /^(\/private)?\/var\/folders\//.test(base) ? '/tmp' : base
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
  if (!remove(own)) throw new Error(`tmpdir-setup: cannot remove ${own}`)
  mkdirSync(own, {mode: 0o700})
  const before = process.env.TMPDIR
  process.env.TMPDIR = own
  return () => {
    if (before === undefined) delete process.env.TMPDIR
    else process.env.TMPDIR = before
    if (remove(own)) return
    console.error(
      `tmpdir-setup: the run is over, but ${own} cannot be removed.\n` +
        `tmpdir-setup: \`lsof +D ${own}\` shows what holds it.`,
    )
    // Vitest only logs a teardown that throws.
    process.exitCode = 1
  }
}

// Windows keeps its own temp directory: no script and no `chmod` there.
export default function setup(): (() => void) | undefined {
  // `||`: an empty TMPDIR counts as unset, as in the script.
  return process.platform === 'win32' ? undefined : useOwnTmpdir(process.env.TMPDIR || '/tmp')
}
