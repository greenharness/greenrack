import {createElement} from 'react'
import {Text} from './Text'

createElement(Text, {children: 'x', 'aria-hidden': true})
createElement(Text, {children: 'x', id: 'note', 'aria-describedby': 'other', as: 'p'})

// @ts-expect-error aria-hidden is a boolean, not a string
createElement(Text, {children: 'x', 'aria-hidden': 'yes'})
