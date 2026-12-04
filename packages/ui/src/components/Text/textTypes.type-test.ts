// Typecheck-only: `pnpm typecheck` compiles this file (it is under src), and
// no test runner picks it up. The @ts-expect-error lines are the assertions.
import {createElement} from 'react'
import {Text} from './Text'

createElement(Text, {children: 'x', 'aria-hidden': true})
createElement(Text, {children: 'x', id: 'note', 'aria-describedby': 'other', as: 'p'})
createElement(Text, {children: 'x', 'aria-current': 'step', as: 'div'})

// @ts-expect-error aria-hidden is a boolean, not a string
createElement(Text, {children: 'x', 'aria-hidden': 'yes'})
