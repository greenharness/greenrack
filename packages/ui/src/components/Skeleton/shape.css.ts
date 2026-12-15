import {css} from 'react-strict-dom'
import {colors} from '@greenharness/greenrack-tokens/tokens/colors.css'
import {radii, spacing} from '@greenharness/greenrack-tokens/tokens/spacing.css'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'

export const shape = css.create({
  stack: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.sm,
    width: '100%',
    boxSizing: 'border-box',
  },
  base: {
    boxSizing: 'border-box',
    backgroundColor: colors.bgInset,
  },
  line: {width: '100%', height: sizes.glyphMd, borderRadius: radii.xs},
  lineLast: {width: '60%'},
  block: {width: '100%', height: sizes.thumbSm, borderRadius: radii.sm},
  circle: {width: sizes.thumbSm, height: sizes.thumbSm, borderRadius: radii.full},
})
