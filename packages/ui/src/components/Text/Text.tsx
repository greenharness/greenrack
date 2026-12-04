import type {ComponentProps, ReactNode} from 'react'
import {html} from 'react-strict-dom'
import {typePresets} from '@greenharness/greenrack-tokens/tokens/type-presets.css'
import {styles} from './styles.css'

export type TextVariant = 'bodySm' | 'bodyMd' | 'bodyLg' | 'caption' | 'label' | 'code' | 'overline'
export type TextColor = 'default' | 'muted' | 'accent' | 'error' | 'success' | 'warning'

// The aria-* keys follow react-strict-dom's span props: an RSD upgrade that
// adds one widens Text's API with it, and narrowing them later is breaking.
type SpanProps = ComponentProps<typeof html.span>
type AriaKey = Extract<keyof SpanProps, `aria-${string}`>
type TextAriaProps = {[Key in AriaKey]?: SpanProps[Key]}
type ForwardedProps = TextAriaProps & {id?: string}

interface TextProps extends TextAriaProps {
  variant?: TextVariant
  color?: TextColor
  weight?: 'normal' | 'medium' | 'semibold' | 'bold'
  align?: 'start' | 'center' | 'end'
  truncate?: boolean
  as?: 'span' | 'p' | 'div'
  /** Forwarded to the rendered element, so another element's aria-describedby or aria-labelledby can name it. */
  id?: string
  children: ReactNode
}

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

// The types already admit only id and aria-*; the filter drops whatever an
// untyped (JS) caller passes besides them, such as style, role or data-*.
function pickForwarded(rest: ForwardedProps): ForwardedProps {
  return Object.fromEntries(
    Object.entries(rest).filter(([name]) => name === 'id' || name.startsWith('aria-')),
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
