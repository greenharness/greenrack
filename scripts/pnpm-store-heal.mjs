#!/usr/bin/env node
// Restores packages whose files the shared pnpm store lost.
//
// Why: `pnpm store prune` deletes every store file whose hard-link count is 1.
// A postinstall that replaces a file of its package (esbuild swaps `bin/esbuild`
// for the native binary; msgpackr-extract does the same to
// `bin/download-prebuilds.js`) drops the link between that store file and
// node_modules, so prune removes the file; the package index can stay behind (the state this
// script finds and repairs), or go with it (then `pnpm fetch` or an online
// `pnpm install` restores the package), though a
// lockfile still pins the package. Then `pnpm install --offline` fails with
// ERR_PNPM_NO_OFFLINE_TARBALL. Nothing on this host calls prune on a schedule;
// it was run by hand.
//
// Usage: node scripts/pnpm-store-heal.mjs [--check]   (--check only reports; exit 1 if any is missing)
import {execFileSync} from 'node:child_process'
import {existsSync, readdirSync, readFileSync} from 'node:fs'
import {join} from 'node:path'

const check = process.argv.includes('--check')
const store = execFileSync('pnpm', ['store', 'path'], {encoding: 'utf8'}).trim()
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

let result = scan()
if (result.broken.size === 0 && result.unreadable.length === 0) {
  console.log('pnpm store: every indexed file is present')
  process.exit(0)
}
report(result)
if (check) process.exit(1)
for (const spec of result.broken) execFileSync('pnpm', ['store', 'add', spec], {stdio: 'inherit'})
result = scan()
if (result.broken.size || result.unreadable.length) {
  report(result)
  process.exit(1)
}
console.log('pnpm store: repaired')
