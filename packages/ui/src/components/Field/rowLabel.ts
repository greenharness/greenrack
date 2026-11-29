import type {NecessityIndicator} from '../Form/FormContext'
import {devWarnOnce} from '../../shared/devWarnOnce'

// Kept free of React so the Node `unit` tests can import it.

// The suffix a screen reader reads on the web: the " (required)" text is in
// the label, the " *" icon is aria-hidden.
export function necessitySuffix(
  indicator: NecessityIndicator | undefined,
  required?: boolean,
): string {
  return indicator === 'label' ? (required ? ' (required)' : ' (optional)') : ''
}

// What leads a message in a row's line: the field's name, without its necessity
// suffix; `errorLabel` names a Field whose label is not plain text.
export function rowLabelOf(
  errorLabel: string | undefined,
  labelText: string | undefined,
  indicator: NecessityIndicator | undefined,
  required: boolean | undefined,
): string | undefined {
  if (errorLabel) return errorLabel
  if (!labelText) return undefined
  const suffix = necessitySuffix(indicator, required)
  return suffix && labelText.endsWith(suffix) ? labelText.slice(0, -suffix.length) : labelText
}

/** A Field in a row whose error shows with nothing to lead it reads in the
 *  shared line with no field name: say so once (development only). Call it once
 *  the Field's slot in the line exists, when its label and `fallbackLabel` have
 *  settled; earlier they are still unset for a named Field. */
export function warnIfUnnamedRowField(label: string | undefined, controlId: string): void {
  if (label) return
  devWarnOnce(
    'Field.Row',
    'unnamed-field',
    `a Field in a Field.Row has no name (control ${controlId}), so its error reads on the row line with no field name. Give the Field a Field.Label, an errorLabel, or give its control an aria-label or aria-labelledby.`,
  )
}
