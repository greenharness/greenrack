// Typecheck-only: `pnpm typecheck` compiles this file (it is under src), and
// no test runner picks it up. The @ts-expect-error line and the `no*` consts
// are the assertions.
import {createElement, type ComponentProps} from 'react'
import {Text} from './Text'

createElement(Text, {children: 'x', 'aria-hidden': true})
createElement(Text, {children: 'x', id: 'note', 'aria-describedby': 'other', as: 'p'})
createElement(Text, {children: 'x', 'aria-current': 'step', as: 'div'})

createElement(Text, {
  children: 'x',
  'aria-label': 'Note',
  'aria-labelledby': 'other',
  'aria-live': 'polite',
})

// @ts-expect-error aria-hidden is a boolean, not a string
createElement(Text, {children: 'x', 'aria-hidden': 'yes'})

// Role-specific attributes are not props: each line compiles only while the
// key is absent from Text's props.
type Props = ComponentProps<typeof Text>
export const noAriaChecked: 'aria-checked' extends keyof Props ? never : true = true
export const noAriaExpanded: 'aria-expanded' extends keyof Props ? never : true = true
