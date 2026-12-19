import type {Meta, StoryObj} from '@storybook/react'
import {expect, screen, userEvent, waitFor, within} from 'storybook/test'
import {LoginFormRecipe} from './login-form.recipe'
import {DataTableRecipe} from './data-table.recipe'
import {SettingsPageRecipe} from './settings-page.recipe'
import {EmptyStateRecipe} from './empty-state.recipe'
import {ActionMenuRecipe} from './action-menu.recipe'
import {FilterBarRecipe} from './filter-bar.recipe'
import {SplitPaneRecipe} from './split-pane.recipe'
import {AdminDetailPageRecipe} from './admin-detail-page.recipe'
import {PageWithSideNavRecipe} from './page-with-sidenav.recipe'
import axe from 'axe-core'
import {CommandPaletteRecipe} from './command-palette.recipe'

const meta: Meta = {
  title: 'Recipes',
}

export default meta
type Story = StoryObj

export const LoginForm: Story = {
  render: () => <LoginFormRecipe />,
}

export const DataTable: Story = {
  render: () => <DataTableRecipe />,
}

export const SettingsPage: Story = {
  render: () => <SettingsPageRecipe />,
}

export const EmptyState: Story = {
  render: () => <EmptyStateRecipe />,
}

export const ActionMenu: Story = {
  render: () => <ActionMenuRecipe />,
  play: async ({canvas}) => {
    // Menu.Trigger is the button: the recipe must not nest a control in it
    // (a <button> in a <button> is invalid HTML and breaks hydration).
    const trigger = canvas.getByRole('button', {name: 'Actions'})
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
    await expect(trigger.querySelector('button, a[href], [role="button"]')).toBeNull()
  },
}

export const FilterBar: Story = {
  render: () => <FilterBarRecipe />,
}

export const SplitPane: Story = {
  render: () => <SplitPaneRecipe />,
}

export const AdminDetailPage: Story = {
  render: () => <AdminDetailPageRecipe />,
}

export const PageWithSideNav: Story = {
  render: () => <PageWithSideNavRecipe />,
}

function pressShortcut(init: KeyboardEventInit) {
  const event = new KeyboardEvent('keydown', {bubbles: true, cancelable: true, ...init})
  document.dispatchEvent(event)
  return event
}

export const CommandPalette: Story = {
  render: () => <CommandPaletteRecipe />,
  play: async ({canvasElement}) => {
    const opener = within(canvasElement).getByRole('button', {name: /Search/})
    opener.focus()

    // Plain k and Shift+Cmd+K do not open it.
    await expect(pressShortcut({key: 'k'}).defaultPrevented).toBe(false)
    await expect(pressShortcut({key: 'k', metaKey: true, shiftKey: true}).defaultPrevented).toBe(
      false,
    )
    await expect(screen.queryByRole('dialog')).toBeNull()

    // Cmd+K opens it and the browser's own shortcut is prevented.
    const cmdK = pressShortcut({key: 'k', metaKey: true})
    await expect(cmdK.defaultPrevented).toBe(true)
    const combobox = await screen.findByRole('combobox')
    await expect(combobox).toHaveFocus()
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')

    // The listbox is reachable, grouped, and the highlight is tracked.
    const options = await screen.findAllByRole('option')
    await expect(options.length).toBe(7)
    await expect(combobox).toHaveAttribute('aria-activedescendant', options[0].id)
    await userEvent.keyboard('{ArrowDown}')
    await expect(combobox).toHaveAttribute('aria-activedescendant', options[1].id)
    await expect(combobox).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}{ArrowUp}')
    await expect(combobox).toHaveAttribute('aria-activedescendant', options[options.length - 1].id)
    // The highlighted last option has scrolled into the list's view.
    const listRect = screen.getByRole('listbox').getBoundingClientRect()
    await waitFor(() => {
      const rect = options[options.length - 1].getBoundingClientRect()
      expect(rect.bottom).toBeLessThanOrEqual(listRect.bottom + 1)
    })

    // The results sit inside the dialog and clear of its footer.
    const dialog = screen.getByRole('dialog')
    const listbox = screen.getByRole('listbox')
    await expect(dialog).toContainElement(listbox)
    const footerRect = screen.getByText('Escape to close').getBoundingClientRect()
    await expect(listbox.getBoundingClientRect().bottom).toBeLessThanOrEqual(footerRect.top)
    await expect(options[0].closest('[role="group"]')).not.toBeNull()

    // The footer names its keys; the live region announces the count.
    const status = screen.getByRole('status')
    await waitFor(() => expect(status).toHaveTextContent('7 results'))
    await expect(screen.getByText('Up and Down to move')).toBeInTheDocument()
    await expect(screen.getByText('Enter to open')).toBeInTheDocument()
    await expect(screen.getByText('Escape to close')).toBeInTheDocument()

    // The story's own axe pass runs after the play, with the dialog closed:
    // check the open palette, groups included, here.
    // The page behind the modal (the opener) is out of scope: its backdrop dims it.
    const audit = await axe.run(
      {exclude: [canvasElement]},
      {
        runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
        rules: {region: {enabled: false}},
      },
    )
    await expect(audit.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([])

    // Filtering resets the highlight and changes the count.
    await userEvent.type(combobox, 'vault')
    await waitFor(() => expect(status).toHaveTextContent('2 results'))
    const filtered = await screen.findAllByRole('option')
    await expect(combobox).toHaveAttribute('aria-activedescendant', filtered[0].id)

    // No match: a visible row, an announcement, no active option, Enter does nothing.
    await userEvent.clear(combobox)
    await userEvent.type(combobox, 'zzz')
    await waitFor(() => expect(status).toHaveTextContent('No results'))
    // The visible row and the live region both say it.
    await expect(screen.getAllByText('No results')).toHaveLength(2)
    await expect(combobox).not.toHaveAttribute('aria-activedescendant')
    await userEvent.keyboard('{Enter}')
    await expect(screen.getByRole('dialog')).toBeInTheDocument()

    // Cmd+K while open closes it; reopening starts from an empty query.
    pressShortcut({key: 'k', metaKey: true})
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    pressShortcut({key: 'k', metaKey: true})
    await expect((await screen.findAllByRole('option')).length).toBe(7)

    // Esc closes it and focus returns to the opener.
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(opener).toHaveFocus())

    // Selecting after typing clears the query for the next open.
    pressShortcut({key: 'k', ctrlKey: true})
    const typed = await screen.findByRole('combobox')
    await userEvent.type(typed, 'vault')
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('2 results'))
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    // Ctrl+K opens it too, with every result back; a click selects an option and closes it.
    const ctrlK = pressShortcut({key: 'k', ctrlKey: true})
    await expect(ctrlK.defaultPrevented).toBe(true)
    const first = (await screen.findAllByRole('option'))[0]
    await userEvent.click(first)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(within(canvasElement).getByText(/^Opened /)).toBeInTheDocument()
  },
}
