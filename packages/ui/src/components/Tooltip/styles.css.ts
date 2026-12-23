import {css} from 'react-strict-dom'
import {colors} from '@greenharness/greenrack-tokens/tokens/colors.css'
import {spacing, radii} from '@greenharness/greenrack-tokens/tokens/spacing.css'
import {typography} from '@greenharness/greenrack-tokens/tokens/typography.css'
import {shadows} from '@greenharness/greenrack-tokens/tokens/shadows.css'
import {borders} from '@greenharness/greenrack-tokens/tokens/borders.css'
import {layers} from '@greenharness/greenrack-tokens/tokens/layers.css'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'

export const styles = css.create({
  root: {
    position: 'relative',
    display: 'inline-flex',
  },
  // In the ThemeProvider portal mount, at coordinates measured from the
  // trigger (Tooltip.tsx), so no ancestor of the trigger clips it.
  popup: {
    position: 'fixed',
    top: 0,
    left: 0,
    boxSizing: 'border-box',
    // Above a modal, a Popover or a Menu it may open from: a tooltip is
    // transient (it closes on blur and pointer leave).
    zIndex: layers.popup,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
    paddingLeft: spacing.sm,
    paddingRight: spacing.sm,
    backgroundColor: colors.bgCard,
    color: colors.text,
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSizeXs,
    lineHeight: typography.lineHeight,
    borderRadius: radii.sm,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    boxShadow: shadows.md,
    // One line while it is short; longer text wraps at a readable width, even an
    // unbroken identifier or URL, instead of being cut.
    width: 'max-content',
    // Twice VIEWPORT_MARGIN (position.ts, spacing.xs): the room kept from each edge.
    maxWidth: `min(${sizes.popupMaxW}, calc(100vw - 2 * ${spacing.xs}))`,
    overflowWrap: 'anywhere',
    pointerEvents: 'none',
  },
  // Mounted but not shown: before its first placement, and while the
  // trigger is wholly outside the viewport.
  hidden: {
    visibility: 'hidden',
  },
  popupPosition: (top: number, left: number) => ({
    top,
    left,
  }),
})
