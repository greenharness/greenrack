import {useEffect, useId, useMemo, useRef, useState} from 'react'
import {Dialog} from '../../../packages/ui/src/components/Dialog/Dialog'
import {Listbox} from '../../../packages/ui/src/components/Listbox/Listbox'
import {Input} from '../../../packages/ui/src/components/Input/Input'
import {Button} from '../../../packages/ui/src/components/Button/Button'
import {Inline} from '../../../packages/ui/src/components/Inline/Inline'
import {Stack} from '../../../packages/ui/src/components/Stack/Stack'
import {Text} from '../../../packages/ui/src/components/Text/Text'
import {Kbd} from '../../../packages/ui/src/components/Kbd/Kbd'
import {LiveRegion} from '../../../packages/ui/src/components/LiveRegion/LiveRegion'
import type {ComponentMeta} from '../types'

export const recipeMeta: ComponentMeta = {
  description:
    'Command palette: Cmd+K / Ctrl+K opens a Dialog with a combobox Input (Listbox.getAnchorProps), grouped results with Kbd hints, a footer of keys and a mounted LiveRegion announcing "N results". Arrows move the highlight (aria-activedescendant), Enter selects, Esc closes and returns focus.',
  whenToUse: [
    'Jump to any page, record or action from the keyboard in an app with many destinations',
    'A search that opens over the current page and returns to it when dismissed',
  ],
  whenNotToUse: [
    'Choosing a value for a form field — use Combobox',
    'Filtering a table or list that is already on the page — use a filter bar',
    'A short list of actions on one control — use Menu',
  ],
  example: '<CommandPaletteRecipe />',
}

interface Command {
  value: string
  label: string
  group: 'Docs' | 'Articles' | 'Alerts' | 'Actions'
  keys?: readonly string[]
}

const COMMANDS: readonly Command[] = [
  {value: 'doc-runbooks', label: 'Runbooks overview', group: 'Docs'},
  {value: 'doc-vault', label: 'Vault token rotation', group: 'Docs'},
  {value: 'article-outage', label: 'Postmortem: DNS outage', group: 'Articles'},
  {value: 'alert-vault', label: 'VaultTokenExpiringSoon', group: 'Alerts'},
  {value: 'alert-disk', label: 'NodeDiskPressure', group: 'Alerts'},
  {value: 'act-review', label: 'Review next', group: 'Actions', keys: ['J']},
  {value: 'act-new', label: 'New article', group: 'Actions', keys: ['N']},
]

const GROUPS = ['Docs', 'Articles', 'Alerts', 'Actions'] as const

function isPaletteShortcut(event: KeyboardEvent) {
  return (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
}

export function CommandPaletteRecipe() {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlightedId, setHighlightedId] = useState<string | null>(null)
  const [chosen, setChosen] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const optionId = (value: string) => `${listId}-${value}`

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return COMMANDS.filter((command) => command.label.toLowerCase().includes(needle))
  }, [query])

  // Cmd+K and Ctrl+K open the palette. Ctrl+K is the browser's search
  // shortcut, so the event's default is prevented.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isPaletteShortcut(event)) return
      event.preventDefault()
      setOpen(true)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  // The highlight starts on the first result and resets when the results change.
  const firstId = results[0] ? optionId(results[0].value) : null
  useEffect(() => {
    setHighlightedId(firstId)
  }, [firstId, query])

  // Input forwards no combobox ARIA, so the anchor's attributes are set on the
  // element itself, as Listbox does for an editor. The input mounts with the
  // dialog, hence the dependency on `open`.
  useEffect(() => {
    const input = inputRef.current
    if (!input) return
    input.setAttribute('role', 'combobox')
    const anchor = Listbox.getAnchorProps({id: listId, open: true, highlightedId})
    for (const [name, value] of Object.entries(anchor)) {
      if (value === undefined) input.removeAttribute(name)
      else input.setAttribute(name, String(value))
    }
  }, [open, listId, highlightedId])

  const choose = (value: string) => {
    setChosen(value)
    setOpen(false)
  }

  const move = (step: 1 | -1) => {
    if (results.length === 0) return
    const index = results.findIndex((command) => optionId(command.value) === highlightedId)
    const next = (index + step + results.length) % results.length
    setHighlightedId(optionId(results[next].value))
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
    } else if (event.key === 'Enter') {
      const command = results.find((item) => optionId(item.value) === highlightedId)
      if (command) {
        event.preventDefault()
        choose(command.value)
      }
    }
  }

  const announcement =
    results.length === 0
      ? 'No results'
      : `${results.length} ${results.length === 1 ? 'result' : 'results'}`

  return (
    <Stack gap="md">
      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) setQuery('')
        }}
        initialFocus={inputRef}
      >
        <Dialog.Trigger>
          <Button variant="secondary">
            <Inline gap="sm" align="center">
              Search
              <Kbd keys={['Cmd', 'K']} aria-hidden />
            </Inline>
          </Button>
        </Dialog.Trigger>
        <Dialog.Portal size="md" aria-label="Command palette">
          <Dialog.Body>
            <Stack gap="sm">
              <Input
                ref={inputRef}
                aria-label="Search commands"
                placeholder="Search docs, articles, alerts and actions"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onKeyDown}
                autoComplete="off"
              />
              <Listbox.Root
                id={listId}
                open
                anchor={() => inputRef.current?.getBoundingClientRect()}
                matchAnchorWidth
                highlightedId={highlightedId}
                onHighlight={setHighlightedId}
                onSelect={choose}
                getOptionId={optionId}
                aria-label="Results"
              >
                {GROUPS.map((group) => {
                  const items = results.filter((command) => command.group === group)
                  if (items.length === 0) return null
                  return (
                    <Stack key={group} gap="xs">
                      <Text variant="caption" color="muted">
                        {group}
                      </Text>
                      {items.map((command) => (
                        <Listbox.Option key={command.value} value={command.value}>
                          <Inline gap="sm" align="center" justify="between">
                            <Text>{command.label}</Text>
                            {command.keys ? <Kbd keys={command.keys} aria-hidden /> : null}
                          </Inline>
                        </Listbox.Option>
                      ))}
                    </Stack>
                  )
                })}
                {results.length === 0 ? <Listbox.Empty>No results</Listbox.Empty> : null}
              </Listbox.Root>
              <LiveRegion visuallyHidden>{announcement}</LiveRegion>
            </Stack>
          </Dialog.Body>
          <Dialog.Footer>
            <Inline gap="md" align="center">
              <Inline gap="xs" align="center">
                <Kbd keys={['↑', '↓']} />
                <Text variant="caption" color="muted">
                  move
                </Text>
              </Inline>
              <Inline gap="xs" align="center">
                <Kbd keys={['↵']} />
                <Text variant="caption" color="muted">
                  open
                </Text>
              </Inline>
              <Inline gap="xs" align="center">
                <Kbd keys={['Esc']} />
                <Text variant="caption" color="muted">
                  close
                </Text>
              </Inline>
            </Inline>
          </Dialog.Footer>
        </Dialog.Portal>
      </Dialog.Root>
      <Text color="muted">{chosen ? `Opened ${chosen}` : 'Nothing opened yet.'}</Text>
    </Stack>
  )
}
