import {css} from 'react-strict-dom'
import {colors} from '@greenharness/greenrack-tokens/tokens/colors.css'
import {spacing, radii} from '@greenharness/greenrack-tokens/tokens/spacing.css'
import {typography} from '@greenharness/greenrack-tokens/tokens/typography.css'
import {shadows} from '@greenharness/greenrack-tokens/tokens/shadows.css'
import {duration} from '@greenharness/greenrack-tokens/tokens/motion.css'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'
import {borders} from '@greenharness/greenrack-tokens/tokens/borders.css'
import {layers} from '@greenharness/greenrack-tokens/tokens/layers.css'

export const styles = css.create({
  popup: {
    // Fixed, with top/left (and width) applied inline from the anchor's rect,
    // so the list escapes any ancestor with overflow: hidden or a transform.
    position: 'fixed',
    top: 0,
    left: 0,
    backgroundColor: colors.bgCard,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.sm,
    boxShadow: shadows.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
    overflowY: 'auto',
    // Above Dialog/Drawer (1000/1001): they portal into the same mount.
    zIndex: layers.popup,
    // The portal mount is pointer-events: none; the list takes them back.
    pointerEvents: 'auto',
  },
  // An inline list: in its parent's flow, scrolling inside it.
  inline: {
    overflowY: 'auto',
  },
  groupLabel: {
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
    paddingLeft: spacing.md,
    paddingRight: spacing.md,
    fontSize: typography.fontSizeXs,
    fontFamily: typography.fontFamily,
    color: colors.textMuted,
  },
  // A list that does not take the anchor's width (an editor typeahead).
  ownWidth: {
    minWidth: sizes.popupMinW,
  },
  maxHeightListMaxH: {
    maxHeight: sizes.listMaxH,
  },
  maxHeightListMaxHSm: {
    maxHeight: sizes.listMaxHSm,
  },
  position: (top: number, left: number) => ({
    top,
    left,
  }),
  width: (width: number) => ({
    width,
  }),
  option: {
    display: 'flex',
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.md,
    fontSize: typography.fontSizeSm,
    fontFamily: typography.fontFamily,
    color: colors.text,
    cursor: 'pointer',
    backgroundColor: 'transparent',
    transitionProperty: 'background-color',
    transitionDuration: duration.fast,
  },
  optionSelected: {
    color: colors.accent,
    fontWeight: typography.fontWeightMedium,
  },
  // The accent bar is the indicator (3:1 against the surface, WCAG 1.4.11);
  // the tint is not bgCardHover, so a Kbd in the row keeps its own fill. The
  // transparent outline is what forced-colors mode paints, where fills and
  // shadows are dropped.
  optionHighlighted: {
    backgroundColor: colors.bgSelected,
    boxShadow: `inset ${borders.accent} 0 0 0 ${colors.accent}`,
    outlineStyle: 'solid',
    outlineWidth: borders.focusRing,
    outlineColor: 'transparent',
    outlineOffset: `calc(-1 * ${borders.focusRing})`,
  },
  optionDisabled: {
    color: colors.textMuted,
    cursor: 'default',
  },
  empty: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.md,
    fontSize: typography.fontSizeSm,
    fontFamily: typography.fontFamily,
    color: colors.textMuted,
  },
})
