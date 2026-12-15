import {css} from 'react-strict-dom'
import {duration, easing} from '@greenharness/greenrack-tokens/tokens/motion.css'

// Rests at full opacity at both ends: the global reduced-motion reset cuts the
// animation to one 0.01ms iteration, which leaves a still placeholder.
const pulse = css.keyframes({
  '0%': {opacity: 1},
  '50%': {opacity: 0.5},
  '100%': {opacity: 1},
})

export const styles = css.create({
  pulsing: {
    animationName: pulse,
    animationDuration: duration.pulse,
    animationTimingFunction: easing.standard,
    animationIterationCount: 'infinite',
  },
})
