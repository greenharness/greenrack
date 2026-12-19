import type {Meta, StoryObj} from '@storybook/react'
import {expect, fn, waitFor} from 'storybook/test'
import {css, html} from 'react-strict-dom'
import {Input} from './Input'
import {Field} from '../Field/Field'
import {Stack} from '../Stack/Stack'
import {spacing} from '@greenharness/greenrack-tokens/tokens/spacing.css'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'

const meta: Meta<typeof Input> = {
  title: 'Components/Input',
  component: Input,
  args: {
    onChange: fn(),
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'error', 'ghost'],
    },
    type: {
      control: 'select',
      options: ['text', 'password', 'email', 'number'],
    },
    disabled: {control: 'boolean'},
  },
}

export default meta
type Story = StoryObj<typeof Input>

export const Default: Story = {
  args: {placeholder: 'Enter text...'},
  play: async ({args, canvas, userEvent}) => {
    const input = canvas.getByPlaceholderText('Enter text...')
    await expect(input).toBeInTheDocument()
    await expect(input).toBeEnabled()

    await userEvent.type(input, 'Hello world')
    await expect(input).toHaveValue('Hello world')
    await expect(args.onChange).toHaveBeenCalled()
  },
}

export const KeyboardEvents: Story = {
  args: {placeholder: 'Search commands', onFocus: fn(), onKeyDown: fn(), onKeyUp: fn()},
  play: async ({args, canvas, userEvent}) => {
    const input = canvas.getByPlaceholderText('Search commands')
    await userEvent.click(input)
    await expect(args.onFocus).toHaveBeenCalledTimes(1)

    await userEvent.keyboard('{ArrowDown}{Enter}{Escape}')
    const keys = (args.onKeyDown as ReturnType<typeof fn>).mock.calls.map(
      ([e]) => (e as React.KeyboardEvent).key,
    )
    await expect(keys).toEqual(['ArrowDown', 'Enter', 'Escape'])
    await expect(args.onKeyUp).toHaveBeenCalledTimes(3)
  },
}

/** The error variant is shown the way it is used: in a Field that says what is
 *  wrong, so the red control has a message and `aria-describedby` names it. */
export const Error: Story = {
  args: {variant: 'error', placeholder: 'Invalid input'},
  render: (args) => (
    <Field.Root invalid>
      <Field.Label>Name</Field.Label>
      <Input {...args} />
      <Field.Error>Enter a name</Field.Error>
    </Field.Root>
  ),
  play: async ({canvas}) => {
    const input = canvas.getByPlaceholderText('Invalid input')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription('Enter a name')
  },
}

/** Inside a `Field.Root required` the input is required, so the browser refuses
 *  an empty submit; its own `required={false}` still wins. */
export const RequiredInField: Story = {
  render: (args) => (
    <Stack gap="md">
      <Field.Root required>
        <Field.Label>Email</Field.Label>
        <Input {...args} placeholder="Required by its Field" />
      </Field.Root>
      <Field.Root required>
        <Field.Label>Nickname</Field.Label>
        <Input {...args} required={false} placeholder="Opted out" />
      </Field.Root>
    </Stack>
  ),
  play: async ({canvas}) => {
    await expect(canvas.getByPlaceholderText('Required by its Field')).toBeRequired()
    await expect(canvas.getByPlaceholderText('Opted out')).not.toBeRequired()
  },
}

export const Password: Story = {
  args: {type: 'password', placeholder: 'Enter password'},
  play: async ({canvas, userEvent}) => {
    const input = canvas.getByPlaceholderText('Enter password')
    await expect(input).toHaveAttribute('type', 'password')

    await userEvent.type(input, 'secret123')
    await expect(input).toHaveValue('secret123')
  },
}

export const Disabled: Story = {
  args: {placeholder: 'Disabled', disabled: true},
  play: async ({canvas}) => {
    const input = canvas.getByPlaceholderText('Disabled')
    await expect(input).toBeDisabled()
  },
}

const stackStyles = css.create({
  stack: {display: 'flex', flexDirection: 'column', gap: spacing.ms, maxWidth: sizes.panelSm},
})

export const AllVariants: Story = {
  render: () => (
    <html.div style={stackStyles.stack}>
      <Input placeholder="Default input" />
      <Field.Root invalid>
        <Input variant="error" placeholder="Error input" aria-label="Error input" />
        <Field.Error>Enter a value</Field.Error>
      </Field.Root>
      <Input type="password" placeholder="Password input" />
      <Input placeholder="Disabled" disabled />
    </html.div>
  ),
  play: async ({canvas}) => {
    const inputs = canvas.getAllByRole('textbox')
    // password type is not role=textbox, so we expect 3
    await expect(inputs.length).toBe(3)

    const disabled = canvas.getByPlaceholderText('Disabled')
    await expect(disabled).toBeDisabled()
  },
}

// --- Ghost (5.2, direction OutlineOnHover) ---

export const GhostInlineEdit: Story = {
  render: () => (
    <html.div style={layoutStyles.narrow}>
      <Stack gap="md">
        <Field.Root>
          <Field.Label>Title</Field.Label>
          <Input variant="ghost" defaultValue="Printer on floor 3 is jammed" />
        </Field.Root>
        <Field.Root invalid>
          <Field.Label>Assignee</Field.Label>
          <Input variant="ghost" defaultValue="" />
          <Field.Error>Assignee is required</Field.Error>
        </Field.Root>
        <Field.Root disabled>
          <Field.Label>Due</Field.Label>
          <Input variant="ghost" defaultValue="Friday" />
        </Field.Root>
      </Stack>
    </html.div>
  ),
  play: async ({canvas, userEvent}) => {
    const title = canvas.getByRole('textbox', {name: 'Title'})
    // Reads as text at rest: no border colour, no fill.
    await expect(getComputedStyle(title).borderTopColor).toBe('rgba(0, 0, 0, 0)')
    await userEvent.click(title)
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}{Tab}')
    await expect(title).toHaveFocus()
    await expect(getComputedStyle(title).outlineStyle).toBe('solid')
    // The border colour transitions in (duration.fast).
    await waitFor(() => expect(getComputedStyle(title).borderTopColor).not.toBe('rgba(0, 0, 0, 0)'))

    const assignee = canvas.getByRole('textbox', {name: 'Assignee'})
    await expect(assignee).toHaveAttribute('aria-invalid', 'true')
    await expect(getComputedStyle(assignee).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')

    await expect(canvas.getByRole('textbox', {name: 'Due'})).toBeDisabled()
  },
}

const layoutStyles = css.create({
  narrow: {
    maxWidth: sizes.panelSm,
    padding: spacing.md,
  },
})

/** The anchor props of `Listbox.getAnchorProps()` land on the input, so a
 *  Listbox can be anchored to it while it keeps focus. */
export const ComboboxAnchor: Story = {
  args: {
    'aria-label': 'Search commands',
    role: 'combobox',
    'aria-controls': 'results',
    'aria-expanded': true,
    'aria-activedescendant': 'results-option-a',
    'aria-autocomplete': 'list',
    'aria-haspopup': 'listbox',
  },
  play: async ({canvas}) => {
    const input = canvas.getByRole('combobox', {name: 'Search commands'})
    await expect(input).toHaveAttribute('aria-controls', 'results')
    await expect(input).toHaveAttribute('aria-expanded', 'true')
    await expect(input).toHaveAttribute('aria-activedescendant', 'results-option-a')
    await expect(input).toHaveAttribute('aria-autocomplete', 'list')
    await expect(input).toHaveAttribute('aria-haspopup', 'listbox')
  },
}
