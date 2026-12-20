#!/usr/bin/env node
// Restores packages whose files the shared pnpm store lost.
//
// Why: `pnpm store prune` deletes every store file whose hard-link count is 1.
// A postinstall that replaces a file of its package (esbuild swaps `bin/esbuild`
// for the native binary; msgpackr-extract does the same to
// `bin/download-prebuilds.js`) drops the link between that store file and
// node_modules, so prune removes the file, though a lockfile still pins the package. The
// package index can stay behind (the scan below finds it and re-adds the package), or go
// with it (the lockfile check below finds it and `pnpm fetch` restores it). Then
// `pnpm install --offline` fails with ERR_PNPM_NO_OFFLINE_TARBALL. Nothing on this host
// calls prune on a schedule; it was run by hand.
//
// Covers both states: an indexed package with a file missing, and a lockfile package with no
// index entry (`pnpm fetch --offline` fails on it; the repair run is an online `pnpm fetch`).
//
// Usage: node scripts/pnpm-store-heal.mjs [--check]   (--check changes no store file; exit 1 if any is missing. The lockfile check
// runs `pnpm fetch --offline`, which may fill the repository's node_modules/.pnpm)
import {execFileSync, spawnSync} from 'node:child_process'
import {existsSync, readdirSync, readFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const check = process.argv.includes('--check')
const store = execFileSync('pnpm', ['store', 'path'], {encoding: 'utf8'}).trim()
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const indexDir = join(store, 'index')

function scan() {
  const broken = new Set()
  const unreadable = []
  for (const shard of readdirSync(indexDir, {withFileTypes: true})) {
    if (!shard.isDirectory()) continue
    for (const name of readdirSync(join(indexDir, shard.name))) {
      if (!name.endsWith('.json')) continue
      const indexFile = join(indexDir, shard.name, name)
      let entry
      try {
        entry = JSON.parse(readFileSync(indexFile, 'utf8'))
      } catch {
        unreadable.push(indexFile)
        continue
      }
      if (!entry.name || !entry.version || !entry.files) continue
      for (const file of Object.values(entry.files)) {
        const b64 = String(file.integrity ?? '').split('-')[1]
        if (!b64) {
          broken.add(`${entry.name}@${entry.version}`)
          break
        }
        const hex = Buffer.from(b64, 'base64').toString('hex')
        const path = join(
          store,
          'files',
          hex.slice(0, 2),
          hex.slice(2) + (file.mode & 0o111 ? '-exec' : ''),
        )
        if (!existsSync(path)) {
          broken.add(`${entry.name}@${entry.version}`)
          break
        }
      }
    }
  }
  return {broken, unreadable}
}

function report({broken, unreadable}) {
  for (const f of unreadable) console.error(`pnpm store: unreadable index file ${f}`)
  if (broken.size) console.log(`pnpm store: files missing for ${[...broken].join(', ')}`)
}

// Whether the lockfile's packages are all in the store (also finds a package pruned with its index).
function lockfileComplete() {
  const r = spawnSync('pnpm', ['fetch', '--offline'], {cwd: root, encoding: 'utf8'})
  if (r.error) throw r.error
  if (r.status === 0) return true
  const out = `${r.stdout}${r.stderr}`
  if (out.includes('ERR_PNPM_NO_OFFLINE_TARBALL')) return false
  console.error(out)
  throw new Error('pnpm fetch --offline failed for a reason other than a missing package')
}

let result = scan()
const indexClean = result.broken.size === 0 && result.unreadable.length === 0
const lockClean = lockfileComplete()
if (indexClean && lockClean) {
  console.log('pnpm store: every indexed file is present and every lockfile package is stored')
  process.exit(0)
}
report(result)
if (!lockClean) console.log('pnpm store: a lockfile package is missing from the store')
if (check) process.exit(1)
for (const spec of result.broken) execFileSync('pnpm', ['store', 'add', spec], {stdio: 'inherit'})
if (!lockClean) execFileSync('pnpm', ['fetch'], {cwd: root, stdio: 'inherit'})
result = scan()
if (result.broken.size || result.unreadable.length || !lockfileComplete()) {
  report(result)
  process.exit(1)
}
console.log('pnpm store: repaired')
