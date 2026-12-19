import type {Meta, StoryObj} from '@storybook/react'
import {expect, fn, waitFor, within} from 'storybook/test'
import {useCallback, useEffect, useId, useRef, useState} from 'react'
import {css, html} from 'react-strict-dom'
import {colors} from '@greenharness/greenrack-tokens/tokens/colors.css'
import {borders} from '@greenharness/greenrack-tokens/tokens/borders.css'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'
import {spacing, radii} from '@greenharness/greenrack-tokens/tokens/spacing.css'
import axe from 'axe-core'
import {Dialog} from '../Dialog/Dialog'
import {Listbox} from './Listbox'

const meta: Meta = {
  title: 'Components/Listbox',
}

export default meta
type Story = StoryObj

const page = () => within(document.body)

const styles = css.create({
  editor: {
    minHeight: sizes.editorMinH,
    padding: spacing.sm,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.sm,
    color: colors.text,
  },
})

const PEOPLE = ['Ada', 'Grace', 'Linus', 'Margaret']
const onPick = fn()

// A contenteditable typeahead: '@' opens the list, arrows move the highlight,
// Enter picks. The editor keeps focus throughout.
function MentionEditor() {
  const id = useId()
  const editorRef = useRef<HTMLDivElement | null>(null)
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(0)
  const optionId = useCallback((value: string) => `${id}-${value}`, [id])
  const highlightedId = open ? optionId(PEOPLE[highlighted]!) : null

  const pick = useCallback((value: string) => {
    onPick(value)
    editorRef.current?.append(`${value} `)
    setOpen(false)
  }, [])

  // The anchor's ARIA, set on the contenteditable root like an editor would.
  useEffect(() => {
    const editor = editorRef.current
    if (!editor) return
    for (const [name, value] of Object.entries(Listbox.getAnchorProps({id, open, highlightedId}))) {
      if (value === undefined) editor.removeAttribute(name)
      else editor.setAttribute(name, String(value))
    }
  }, [id, open, highlightedId])

  useEffect(() => {
    const editor = editorRef.current
    if (!editor) return
    editor.setAttribute('contenteditable', 'true')
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '@') {
        setOpen(true)
        setHighlighted(0)
        return
      }
      if (!openRef.current) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setHighlighted((i) => (i + 1) % PEOPLE.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setHighlighted((i) => (i - 1 + PEOPLE.length) % PEOPLE.length)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        pick(PEOPLE[highlightedRef.current]!)
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    editor.addEventListener('keydown', onKeyDown)
    return () => editor.removeEventListener('keydown', onKeyDown)
  }, [pick])

  const openRef = useRef(open)
  openRef.current = open
  const highlightedRef = useRef(highlighted)
  highlightedRef.current = highlighted

  return (
    <>
      <html.div
        ref={editorRef}
        role="textbox"
        aria-label="Message"
        aria-multiline={true}
        style={styles.editor}
      />
      <Listbox.Root
        id={id}
        open={open}
        anchor={() => editorRef.current?.getBoundingClientRect()}
        highlightedId={highlightedId}
        onHighlight={(next) => {
          const index = PEOPLE.findIndex((p) => optionId(p) === next)
          if (index >= 0) setHighlighted(index)
        }}
        onSelect={pick}
        getOptionId={optionId}
        aria-label="People"
      >
        {PEOPLE.map((person) => (
          <Listbox.Option key={person} value={person}>
            {person}
          </Listbox.Option>
        ))}
      </Listbox.Root>
    </>
  )
}

export const EditorTypeahead: Story = {
  beforeEach: () => {
    onPick.mockClear()
  },
  render: () => <MentionEditor />,
  play: async ({canvas, userEvent}) => {
    const editor = canvas.getByRole('textbox', {name: 'Message'})
    await userEvent.click(editor)
    await userEvent.keyboard('@')
    const list = await page().findByRole('listbox', {name: 'People'})
    await expect(editor).toHaveFocus()
    await expect(editor).toHaveAttribute('aria-expanded', 'true')
    await expect(editor).toHaveAttribute('aria-controls', list.id)

    await userEvent.keyboard('{ArrowDown}')
    const grace = page().getByRole('option', {name: 'Grace'})
    await expect(editor).toHaveAttribute('aria-activedescendant', grace.id)
    await expect(editor).toHaveFocus()
    // The active descendant is the selected option of the pattern; the rest are not.
    await expect(grace).toHaveAttribute('aria-selected', 'true')
    await expect(page().getByRole('option', {name: 'Linus'})).toHaveAttribute(
      'aria-selected',
      'false',
    )

    // A press on an option picks it and leaves focus in the editor.
    await userEvent.click(page().getByRole('option', {name: 'Linus'}))
    await expect(onPick).toHaveBeenCalledWith('Linus')
    await waitFor(() => expect(page().queryByRole('listbox')).not.toBeInTheDocument())
    await expect(editor).toHaveFocus()
    await expect(editor).toHaveAttribute('aria-expanded', 'false')
    await expect(editor).not.toHaveAttribute('aria-activedescendant')
  },
}

export const EmptyList: Story = {
  render: () => (
    <Listbox.Root
      id="empty-list"
      open
      anchor={() => new DOMRect(16, 16, 200, 24)}
      highlightedId={null}
      aria-label="Results"
    >
      <Listbox.Empty>No match</Listbox.Empty>
    </Listbox.Root>
  ),
  play: async () => {
    await expect(await page().findByText('No match')).toBeVisible()
  },
}

// Inline: the list sits in the dialog's own flow, grouped, clear of the footer.
export const InlineGroupedInDialog: Story = {
  render: () => (
    <Dialog.Root defaultOpen>
      <Dialog.Portal size="sm" aria-label="Pick a person">
        <Dialog.Body>
          <Listbox.Root
            inline
            open
            id="inline-people"
            highlightedId={null}
            aria-label="People"
            maxHeight="listMaxHSm"
            onSelect={onPick}
          >
            <Listbox.Group label="Engineers">
              <Listbox.Option value="Ada">Ada</Listbox.Option>
              <Listbox.Option value="Linus">Linus</Listbox.Option>
            </Listbox.Group>
            <Listbox.Group label="Admirals">
              <Listbox.Option value="Grace">Grace</Listbox.Option>
            </Listbox.Group>
          </Listbox.Root>
        </Dialog.Body>
        <Dialog.Footer>Footer</Dialog.Footer>
      </Dialog.Portal>
    </Dialog.Root>
  ),
  play: async () => {
    const dialog = await page().findByRole('dialog')
    const list = page().getByRole('listbox', {name: 'People'})
    await expect(dialog).toContainElement(list)
    await expect(page().getByRole('group', {name: 'Engineers'})).toContainElement(
      page().getByRole('option', {name: 'Ada'}),
    )
    await expect(page().getByRole('group', {name: 'Admirals'})).toContainElement(
      page().getByRole('option', {name: 'Grace'}),
    )
    await expect(list.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      page().getByText('Footer').getBoundingClientRect().top,
    )
    const audit = await axe.run(document.body, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
      rules: {region: {enabled: false}},
    })
    await expect(audit.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([])
  },
}
