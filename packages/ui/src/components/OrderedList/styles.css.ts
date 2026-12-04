import {css} from 'react-strict-dom'
import {colors} from '@greenharness/greenrack-tokens/tokens/colors.css'
import {spacing} from '@greenharness/greenrack-tokens/tokens/spacing.css'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'

export const styles = css.create({
  // react-strict-dom already resets list-style on ol/li; the margin and
  // padding go too, so the list starts at its container's edge.
  root: {
    display: 'flex',
    flexDirection: 'column',
    margin: 0,
    padding: 0,
  },
  gapXs: {gap: spacing.xs},
  gapSm: {gap: spacing.sm},
  gapMs: {gap: spacing.ms},
  gapMd: {gap: spacing.md},
  gapLg: {gap: spacing.lg},
  gapXl: {gap: spacing.xl},
  gapXxl: {gap: spacing.xxl},
  gapXxxl: {gap: spacing.xxxl},
  item: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    margin: 0,
    padding: 0,
  },
  // The number's cell: never narrower than "10.", never shrunk, its digits
  // the same width (fontVariant is inherited by the Text inside, on both
  // platforms), so 9. and 10. end on the same edge.
  marker: {
    minWidth: sizes.listMarkerW,
    flexShrink: 0,
    fontVariant: 'tabular-nums',
  },
  // The item's own content: takes the rest of the row, so a wrapped line
  // starts under the text, not under the number.
  content: {
    flex: 1,
    minWidth: 0,
    color: colors.text,
  },
  // react-strict-dom native has no overflowWrap (React Native breaks a long
  // word by itself); layered on the web only.
  contentWeb: {
    overflowWrap: 'break-word',
  },
})
