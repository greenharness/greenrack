import type {ComponentProps, ReactNode} from 'react'
import {html} from 'react-strict-dom'
import {typePresets} from '@greenharness/greenrack-tokens/tokens/type-presets.css'
import {isNative} from '../../platform'
import {styles} from './styles.css'

export type TextVariant = 'bodySm' | 'bodyMd' | 'bodyLg' | 'caption' | 'label' | 'code' | 'overline'
export type TextColor = 'default' | 'muted' | 'accent' | 'error' | 'success' | 'warning'

// Only the ARIA global attributes: role-specific ones (aria-checked,
// aria-expanded…) never fit the generic and paragraph roles Text renders, and
// Text forwards no role. aria-label and aria-labelledby are prohibited on those
// roles on the web too; they stay because react-strict-dom maps aria-label to
// accessibilityLabel on native. Typed from RSD's span props, which lack
// aria-relevant. TypeScript does not check hyphenated JSX attributes, so a key
// left out here still compiles in JSX and is dropped at runtime.
const ARIA_KEYS = [
  'aria-hidden',
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
  'aria-details',
  'aria-live',
  'aria-atomic',
  'aria-busy',
  'aria-current',
  'aria-owns',
  'aria-keyshortcuts',
] as const
type SpanProps = ComponentProps<typeof html.span>
type AriaKey = (typeof ARIA_KEYS)[number]
type TextAriaProps = {[Key in AriaKey]?: SpanProps[Key]}
const forwardedKeys: ReadonlySet<string> = new Set<string>(['id', 'title', ...ARIA_KEYS])
// `id` is declared on TextProps itself, so the registry generator (which lists
// only direct members) shows it; the ForwardedProps type is picked from it.
interface TextProps extends TextAriaProps {
  variant?: TextVariant
  color?: TextColor
  weight?: 'normal' | 'medium' | 'semibold' | 'bold'
  align?: 'start' | 'center' | 'end'
  truncate?: boolean
  as?: 'span' | 'p' | 'div'
  /** Forwarded to the rendered element, so another element's aria-describedby or aria-labelledby can name it. */
  id?: string
  /** Forwarded to the rendered element on the web: the full text of a `truncate`d one, shown on hover. Dropped on native, which has no hover. */
  title?: string
  children: ReactNode
}
type ForwardedProps = Pick<TextProps, 'id' | 'title' | AriaKey>

const weightMap = {
  normal: styles.weightNormal,
  medium: styles.weightMedium,
  semibold: styles.weightSemibold,
  bold: styles.weightBold,
} as const

const alignMap = {
  start: styles.alignStart,
  center: styles.alignCenter,
  end: styles.alignEnd,
} as const

// The types already admit only id, title and ARIA_KEYS; the filter drops whatever an
// untyped (JS) caller passes besides them, such as style, role, data-* or a
// role-specific aria-* attribute.
// `title` is a hover hint: react-strict-dom native rejects it (dev: console.error
// 'invalid prop "title"') and maps it to nothing, so native never receives it.
function pickForwarded(rest: ForwardedProps): ForwardedProps {
  return Object.fromEntries(
    Object.entries(rest).filter(
      ([name]) => forwardedKeys.has(name) && !(isNative && name === 'title'),
    ),
  ) as ForwardedProps
}

export function Text({
  variant = 'bodyMd',
  color = 'default',
  weight,
  align,
  truncate,
  as = 'span',
  children,
  ...rest
}: TextProps) {
  const forwarded = pickForwarded(rest)
  const style = [
    typePresets[variant],
    styles[color],
    weight && weightMap[weight],
    align && alignMap[align],
    truncate && styles.truncate,
  ]

  if (as === 'p')
    return (
      <html.p style={style} {...forwarded}>
        {children}
      </html.p>
    )
  if (as === 'div')
    return (
      <html.div style={style} {...forwarded}>
        {children}
      </html.div>
    )
  return (
    <html.span style={style} {...forwarded}>
      {children}
    </html.span>
  )
}
