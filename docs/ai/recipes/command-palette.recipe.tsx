import {useEffect, useId, useMemo, useRef, useState} from 'react'
import type {KeyboardEvent as ReactKeyboardEvent} from 'react'
import {Dialog} from '../../../packages/ui/src/components/Dialog/Dialog'
import {Listbox} from '../../../packages/ui/src/components/Listbox/Listbox'
import {css, html} from 'react-strict-dom'
import {colors} from '@greenharness/greenrack-tokens/tokens/colors.css'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'
import {spacing, radii} from '@greenharness/greenrack-tokens/tokens/spacing.css'
import {borders} from '@greenharness/greenrack-tokens/tokens/borders.css'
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
  // The results sit in the dialog's own flow, so they scroll inside it and
  // never cover the footer; a popover would float outside the modal.
  list: {maxHeight: sizes.listMaxH, overflowY: 'auto'},
  heading: {
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
    paddingLeft: spacing.md,
    paddingRight: spacing.md,
  },
  option: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.md,
    borderRadius: radii.sm,
    cursor: 'pointer',
  },
  // The fill is the highlight; the transparent outline is what forced-colors
  // mode paints, where fills are dropped.
  optionHighlighted: {
    backgroundColor: colors.bgCardHover,
    outlineStyle: 'solid',
    outlineWidth: borders.focusRing,
    outlineColor: 'transparent',
    outlineOffset: `calc(-1 * ${borders.focusRing})`,
  },
  empty: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.md,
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
  const listRef = useRef<HTMLDivElement>(null)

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

  // A press on an option must not take focus from the input.
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const keepFocus = (event: MouseEvent) => event.preventDefault()
    list.addEventListener('mousedown', keepFocus)
    return () => list.removeEventListener('mousedown', keepFocus)
  }, [open])

  // Keep the highlighted option in view while the arrows move through a long list.
  useEffect(() => {
    if (!open || !highlightedId) return
    document.getElementById(highlightedId)?.scrollIntoView?.({block: 'nearest'})
  }, [open, highlightedId])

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
              <html.div
                id={listId}
                role="listbox"
                aria-label="Results"
                ref={listRef}
                style={styles.list}
              >
                {GROUPS.map((group) => {
                  const items = results.filter((command) => command.group === group)
                  if (items.length === 0) return null
                  const headingId = `${listId}-group-${group}`
                  return (
                    <html.div key={group} role="group" aria-labelledby={headingId}>
                      <html.div id={headingId} style={styles.heading}>
                        <Text variant="caption" color="muted">
                          {group}
                        </Text>
                      </html.div>
                      {items.map((command) => (
                        <html.div
                          key={command.value}
                          id={optionId(command.value)}
                          role="option"
                          aria-selected={optionId(command.value) === highlightedId}
                          onClick={() => choose(command.value)}
                          onPointerMove={() => setPicked(optionId(command.value))}
                          style={[
                            styles.option,
                            optionId(command.value) === highlightedId && styles.optionHighlighted,
                          ]}
                        >
                          <Text truncate>{command.label}</Text>
                          {command.keys ? <Kbd keys={command.keys} aria-hidden /> : null}
                        </html.div>
                      ))}
                    </html.div>
                  )
                })}
                {results.length === 0 ? (
                  <html.div style={styles.empty}>
                    <Text color="muted">No results</Text>
                  </html.div>
                ) : null}
              </html.div>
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
