import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

// The CLI's bin tests exec dist/bin.js. CI builds it before the unit step; a
// fresh worktree has no dist/, so build once here rather than fail 50+ tests.
// A stale dist/ is not rebuilt: run the package's build to refresh it.
const bin = fileURLToPath(new URL('../dist/bin.js', import.meta.url))

export default function setup(): void {
  if (existsSync(bin)) return
  execFileSync('pnpm', ['--filter', '@greenharness/greenrack-cli', 'run', 'build'], {
    stdio: 'inherit',
  })
}
