import {useEffect, useId, useMemo, useRef, useState} from 'react'
import type {KeyboardEvent as ReactKeyboardEvent} from 'react'
import {Dialog} from '../../../packages/ui/src/components/Dialog/Dialog'
import {Listbox} from '../../../packages/ui/src/components/Listbox/Listbox'
import {css, html} from 'react-strict-dom'
import {spacing} from '@greenharness/greenrack-tokens/tokens/spacing.css'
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
    'Command palette: Cmd+K / Ctrl+K opens a Dialog with a combobox Input (ARIA from Listbox.getAnchorProps) and an inline listbox of grouped results with Kbd hints, a footer of keys and a mounted LiveRegion announcing "N results". Arrows move the highlight (aria-activedescendant), Enter selects, Esc closes and returns focus.',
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

const styles = css.create({
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    width: '100%',
  },
})

const GROUPS = ['Docs', 'Articles', 'Alerts', 'Actions'] as const
type Group = (typeof GROUPS)[number]

interface Command {
  value: string
  label: string
  group: Group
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

function isPaletteShortcut(event: KeyboardEvent) {
  return (
    (event.metaKey || event.ctrlKey) &&
    !event.shiftKey &&
    !event.altKey &&
    event.key.toLowerCase() === 'k'
  )
}

export function CommandPaletteRecipe() {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const [chosen, setChosen] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const optionId = (value: string) => `${listId}-${value}`

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return COMMANDS.filter((command) => command.label.toLowerCase().includes(needle))
  }, [query])

  // Cmd+K and Ctrl+K toggle the palette (not with Shift or Alt). Ctrl+K is the browser's search
  // shortcut, so the event's default is prevented.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isPaletteShortcut(event)) return
      event.preventDefault()
      if (event.repeat) return
      setOpen((wasOpen) => !wasOpen)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  // The highlight is the arrow-key pick while it is still in the results, else
  // the first result: it never names an option that was filtered out.
  const firstId = results[0] ? optionId(results[0].value) : null
  const highlightedId =
    picked && results.some((command) => optionId(command.value) === picked) ? picked : firstId

  // Input forwards no combobox ARIA, so the anchor's attributes (delete this
  // effect once Input forwards them; do not copy it as a pattern) are set on the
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

  // Every way of closing (Esc, backdrop, a pick, Cmd+K again) starts the next
  // open from an empty query.
  useEffect(() => {
    if (open) return
    setQuery('')
    setPicked(null)
  }, [open])

  const choose = (value: string) => {
    setChosen(value)
    setOpen(false)
  }

  const move = (step: 1 | -1) => {
    if (results.length === 0) return
    const index = results.findIndex((command) => optionId(command.value) === highlightedId)
    const next =
      index < 0
        ? step === 1
          ? 0
          : results.length - 1
        : (index + step + results.length) % results.length
    setPicked(optionId(results[next].value))
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
    } else if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      const command = results.find((item) => optionId(item.value) === highlightedId)
      if (command) {
        event.preventDefault()
        choose(command.value)
      }
    }
  }

  // The live region mounts empty with the dialog and is filled afterwards: a
  // region that arrives holding its message is often not read.
  const count = results.length
  useEffect(() => {
    if (!open) {
      setAnnouncement('')
      return
    }
    setAnnouncement(count === 0 ? 'No results' : `${count} ${count === 1 ? 'result' : 'results'}`)
  }, [open, count])

  return (
    <Stack gap="md">
      <Dialog.Root open={open} onOpenChange={setOpen} initialFocus={inputRef}>
        <Dialog.Trigger>
          <Button variant="secondary">
            <Inline gap="sm" align="center">
              Search
              {/* Swap the label for Ctrl K on Windows and Linux. */}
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
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPicked(null)
                }}
                onKeyDown={onKeyDown}
                autoComplete="off"
              />
              <Listbox.Root
                inline
                id={listId}
                open
                aria-label="Results"
                maxHeight="listMaxH"
                highlightedId={highlightedId}
                onHighlight={setPicked}
                onSelect={choose}
                getOptionId={optionId}
              >
                {GROUPS.map((group) => {
                  const items = results.filter((command) => command.group === group)
                  if (items.length === 0) return null
                  return (
                    <Listbox.Group key={group} label={group}>
                      {items.map((command) => (
                        <Listbox.Option key={command.value} value={command.value}>
                          <html.div style={styles.row}>
                            <Text truncate>{command.label}</Text>
                            {command.keys ? <Kbd keys={command.keys} aria-hidden /> : null}
                          </html.div>
                        </Listbox.Option>
                      ))}
                    </Listbox.Group>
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
                <Kbd keys={['↑', '↓']} aria-hidden />
                <Text variant="caption" color="muted">
                  Up and Down to move
                </Text>
              </Inline>
              <Inline gap="xs" align="center">
                <Kbd keys={['↵']} aria-hidden />
                <Text variant="caption" color="muted">
                  Enter to open
                </Text>
              </Inline>
              <Inline gap="xs" align="center">
                <Kbd keys={['Esc']} aria-hidden />
                <Text variant="caption" color="muted">
                  Escape to close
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
