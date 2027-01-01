import {useState} from 'react'
import {Schema} from 'effect'
import {
  Button,
  Field,
  Input,
  ScrollArea,
  Stack,
  Text,
  useFieldControl,
  type FieldControlProps,
} from '@greenharness/greenrack-ui'
import {Form} from '@greenharness/greenrack-ui/form'

/**
 * A custom control: it reads the Field's ids from the package entry's hook.
 * `Text` only displays the wiring: it keeps `id`, `aria-labelledby` and
 * `aria-describedby` but drops the aria state props, so a real control
 * spreads the props on its own interactive element. On native it also sets
 * its own `aria-label` (the Field's label text): `aria-labelledby` does not
 * name a control on iOS.
 */
function ControlIdReadout() {
  const control: FieldControlProps = useFieldControl()
  return <Text {...control}>Control id: {control.id ?? 'none'}</Text>
}

const NameSchema = Schema.Struct({
  name: Schema.String.pipe(
    Schema.minLength(2, {message: () => 'Name must be at least 2 characters'}),
  ),
})

const LINES = Array.from({length: 30}, (_, i) => `Log line ${i + 1}`)

/**
 * Checkpoint C scenarios for C2: a Form submitted by a type="submit" Button
 * (no DOM submit event on native), and a ScrollArea capped at listMaxHSm.
 */
export function FormDemo() {
  const [submitted, setSubmitted] = useState<string | null>(null)
  return (
    <Stack gap="sm">
      <Form
        schema={NameSchema}
        defaultValues={{name: ''}}
        onSubmit={(data) => setSubmitted(data.name)}
      >
        <Stack gap="sm">
          <Field.Root name="name">
            <Field.Label>Project name</Field.Label>
            <Input placeholder="At least 2 characters" />
            <Field.Error />
          </Field.Root>
          <Button type="submit">Create project</Button>
        </Stack>
      </Form>
      <Text>Submitted: {submitted ?? 'nothing yet'}</Text>
      <Field.Root>
        <Field.Label>Custom control</Field.Label>
        <ControlIdReadout />
      </Field.Root>
      <ScrollArea.Root>
        <ScrollArea.Viewport maxHeight="listMaxHSm">
          <ScrollArea.Content>
            {LINES.map((line) => (
              <Text key={line}>{line}</Text>
            ))}
          </ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar>
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </Stack>
  )
}
