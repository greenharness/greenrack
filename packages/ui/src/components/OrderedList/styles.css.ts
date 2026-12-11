import {css} from 'react-strict-dom'
import {colors} from '@greenharness/greenrack-tokens/tokens/colors.css'
import {spacing} from '@greenharness/greenrack-tokens/tokens/spacing.css'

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
  // the same width, so 9. and 10. end on the same edge. fontVariant reaches the
  // Text inside by CSS inheritance on the web, and by react-strict-dom's text
  // style inheritance on native (its inheritedProperties list fontVariant).
  marker: {
    flexShrink: 0,
    fontVariant: 'tabular-nums',
  },
  // On the web the cell's width follows the text (1.625em: 26px at bodyMd, about 23px at bodySm, each a little wider than its "10."),
  // so a resized text keeps 9. and 10. aligned; SIZES_PX.listMarkerW is its
  // default-size equal, for native.
  markerWeb: {
    minWidth: '1.625em',
  },
  // On native the cell is listMarkerW at the default text size, times the
  // system font scale squared (the text scales twice, see Item), so "10." fits.
  markerNative: (minWidth: number) => ({minWidth}),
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
