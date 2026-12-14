#!/usr/bin/env node
import {parseArgs} from 'node:util'
import {loadRegistry} from './registry.js'
import {runLookup, type CommandResult} from './commands/lookup.js'
import {runList} from './commands/list.js'
import {runHook} from './commands/hook.js'
import {nonConsumerNote, runContext} from './commands/context.js'
import {extensionPointer} from './extension-pointer.js'
import {runMockup} from './commands/mockup.js'
import {runSkill} from './commands/skill.js'
import {runDoctor, SCOPES, uiVersionSkew} from './commands/doctor.js'
import {runManifest, cliVersion} from './commands/manifest.js'

function emit(result: CommandResult, json: boolean): never {
  for (const note of result.notes ?? []) process.stderr.write(note + '\n')
  // 2 (usage) and 3 (a file it cannot read or write) are errors: their words
  // go to stderr. 1 is a report (`--check`'s drift), so it stays on stdout.
  if (result.exitCode === 2 || result.exitCode === 3) {
    process.stderr.write(result.text.endsWith('\n') ? result.text : result.text + '\n')
    // A --json caller still gets its result on stdout; the failure is the exit status and stderr.
    if (json) process.stdout.write(JSON.stringify(result.data, null, 2) + '\n')
  } else if (json) {
    process.stdout.write(JSON.stringify(result.data, null, 2) + '\n')
  } else if (result.text !== '') {
    // Nothing to say is nothing on stdout: a hook reads this as context.
    process.stdout.write(result.text.endsWith('\n') ? result.text : result.text + '\n')
  }
  process.exit(result.exitCode ?? 0)
}

function usageError(message: string): never {
  process.stderr.write(
    `${message}\nUsage: greenrack <name|list|manifest|hook|skill|context|mockup|doctor|mcp> [flags] — greenrack manifest for details\n`,
  )
  process.exit(2)
}

function pointToExtension(): void {
  process.stderr.write(extensionPointer(process.cwd(), process.env.PATH ?? '') + '\n')
}

async function main(): Promise<void> {
  let parsed
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: {
        json: {type: 'boolean', default: false},
        part: {type: 'string'},
        props: {type: 'boolean', default: false},
        'source-only': {type: 'boolean', default: false},
        'no-color': {type: 'boolean', default: false},
        check: {type: 'boolean', default: false},
        user: {type: 'boolean', default: false},
        force: {type: 'boolean', default: false},
        session: {type: 'boolean', default: false},
        'catalog-only': {type: 'boolean', default: false},
        full: {type: 'boolean', default: false},
        out: {type: 'string'},
        name: {type: 'string'},
        theme: {type: 'string'},
        overrides: {type: 'string'},
        title: {type: 'string'},
        port: {type: 'string'},
        lan: {type: 'boolean', default: false},
        idle: {type: 'string'},
        stop: {type: 'boolean', default: false},
        help: {type: 'boolean', short: 'h', default: false},
        version: {type: 'boolean', short: 'v', default: false},
      },
    })
  } catch (error) {
    usageError(`greenrack: ${error instanceof Error ? error.message : String(error)}`)
  }
  const {values, positionals} = parsed

  if (values.version) {
    process.stdout.write(cliVersion() + '\n')
    process.exit(0)
  }

  const registry = loadRegistry()

  const [first, ...rest] = positionals

  // Version-skew guard: the registry documents the lockstep-released ui
  // version; warn (stderr only) when a locally installed ui differs. doctor
  // reports the same skew as one of its findings instead, and mockup under the
  // findings it may explain (an unknown-component newer than the checker).
  // A hook's output is the agent's context: no warning rides along with it.
  const fromHook = first === 'hook' && rest[0] === 'first-touch'
  if (!values.json && first !== 'doctor' && first !== 'mockup' && !fromHook) {
    const skew = uiVersionSkew(process.cwd(), SCOPES)
    if (skew) {
      process.stderr.write(
        `greenrack: docs are for @greenharness/greenrack-ui@${skew.own}, you have ${skew.ui}@${skew.installed} — npm i -D ${skew.cli}@${skew.installed}\n`,
      )
    }
  }

  if (values.help || first === undefined) {
    emit(runManifest(registry), values.json)
  }
  if (first === 'manifest') {
    emit(runManifest(registry), values.json)
  }
  if (first === 'list') {
    if (rest.length > 1) usageError('greenrack list takes at most one kind')
    emit(runList(registry, rest[0]), values.json)
  }
  if (first === 'hook') {
    if (rest.length > 1) usageError('greenrack hook takes exactly one event')
    const hookResult = runHook(registry, rest[0], {check: values.check, user: values.user})
    // The grh pointer is for the repo install; grh itself runs the --user one.
    if (rest[0] === 'install' && !values.user) pointToExtension()
    emit(hookResult, values.json)
  }
  if (first === 'skill') {
    if (rest.length > 1) usageError('greenrack skill takes exactly one action')
    const skillResult = runSkill(rest[0], {check: values.check, force: values.force})
    if (rest[0] === 'install') pointToExtension()
    emit(skillResult, values.json)
  }
  if (first === 'context') {
    if (rest.length > 0)
      usageError('greenrack context takes no arguments — run it from the repo root')
    const context = runContext(registry, {
      catalogOnly: values['catalog-only'],
      view: values.full ? 'full' : 'index',
    })
    // A person at a terminal gets the reason for the silence; a hook, a pipe or --json stays quiet.
    const note = process.stderr.isTTY && !values.json ? nonConsumerNote(context) : null
    if (note !== null) process.stderr.write(`${note}\n`)
    emit(context, values.json)
  }
  if (first === 'mockup') {
    const [sub, ...files] = rest
    const mockupOptions = {
      out: values.out,
      name: values.name,
      theme: values.theme,
      overrides: values.overrides,
      title: values.title,
    }
    if (sub === 'serve') {
      emit(
        await runMockup(registry, sub, files, {
          ...mockupOptions,
          port: values.port,
          idle: values.idle,
          lan: values.lan,
          stop: values.stop,
        }),
        values.json,
      )
    }
    emit(runMockup(registry, sub, files, mockupOptions), values.json)
  }
  if (first === 'doctor') {
    if (rest.length > 0)
      usageError('greenrack doctor takes no arguments — run it from the package root')
    emit(runDoctor({session: values.session, json: values.json}), values.json)
  }
  if (first === 'mcp') {
    const {runMcp} = await import('./commands/mcp.js')
    await runMcp(registry)
    return
  }

  // Everything else is a lookup — multiple positionals become a search query.
  const query = [first, ...rest].join(' ')
  emit(
    runLookup(registry, query, {
      part: values.part,
      propsOnly: values.props,
      sourceOnly: values['source-only'],
    }),
    values.json,
  )
}

main().catch((error: unknown) => {
  const exitCode = (error as {exitCode?: number}).exitCode ?? 1
  process.stderr.write(`greenrack: ${error instanceof Error ? error.message : String(error)}\n`)
  process.exit(exitCode)
})
