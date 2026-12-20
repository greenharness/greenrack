#!/usr/bin/env node
// Restores packages whose files the shared pnpm store lost.
//
// Why: `pnpm store prune` deletes every store file whose hard-link count is 1.
// A postinstall that replaces a file of its package (esbuild swaps `bin/esbuild`
// for the native binary; msgpackr-extract does the same to
// `bin/download-prebuilds.js`) drops the link between that store file and
// node_modules, so prune removes the file and its package index, though a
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
const broken = new Set()

for (const shard of readdirSync(indexDir, {withFileTypes: true})) {
  if (!shard.isDirectory()) continue
  for (const name of readdirSync(join(indexDir, shard.name))) {
    if (!name.endsWith('.json')) continue
    let entry
    try {
      entry = JSON.parse(readFileSync(join(indexDir, shard.name, name), 'utf8'))
    } catch {
      continue
    }
    if (!entry.name || !entry.version || !entry.files) continue
    for (const file of Object.values(entry.files)) {
      const hex = Buffer.from(String(file.integrity).split('-')[1], 'base64').toString('hex')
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

if (broken.size === 0) {
  console.log('pnpm store: every indexed file is present')
  process.exit(0)
}
console.log(`pnpm store: files missing for ${[...broken].join(', ')}`)
if (check) process.exit(1)
for (const spec of broken) execFileSync('pnpm', ['store', 'add', spec], {stdio: 'inherit'})
