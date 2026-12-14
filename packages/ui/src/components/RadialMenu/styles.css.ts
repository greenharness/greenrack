import {css} from 'react-strict-dom'
import {colors} from '@greenharness/greenrack-tokens/tokens/colors.css'
import {spacing, radii} from '@greenharness/greenrack-tokens/tokens/spacing.css'
import {typography} from '@greenharness/greenrack-tokens/tokens/typography.css'
import {shadows} from '@greenharness/greenrack-tokens/tokens/shadows.css'
import {duration, easing} from '@greenharness/greenrack-tokens/tokens/motion.css'
import {sizes} from '@greenharness/greenrack-tokens/tokens/sizes.css'
import {borders} from '@greenharness/greenrack-tokens/tokens/borders.css'
import {layers} from '@greenharness/greenrack-tokens/tokens/layers.css'

const enter = css.keyframes({
  from: {opacity: 0, transform: 'scale(0.85)'},
  to: {opacity: 1, transform: 'scale(1)'},
})

export const styles = css.create({
  // A real box (never `display: contents`, which has no box for touch-action):
  // the browser must not claim a touch for scrolling before the long press.
  wrapper: {
    display: 'block',
    touchAction: 'none',
    userSelect: 'none',
    WebkitTouchCallout: 'none',
  },
  // The ring disc, centred on the opening point. Fixed, portalled, and above
  // popups so a menu opened from a Popover or Dialog covers it.
  ring: {
    position: 'fixed',
    boxSizing: 'border-box',
    borderRadius: radii.full,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderStrong,
    backgroundColor: colors.scrimSoft,
    boxShadow: shadows.lg,
    zIndex: layers.popup,
    // The portal layer ignores the pointer so clicks fall through it;
    // the ring takes them back.
    pointerEvents: 'auto',
    outlineStyle: 'none',
    animationName: {
      default: enter,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: duration.fast,
    animationTimingFunction: easing.easeOut,
  },
  ringPosition: (top: number, left: number, size: number) => ({
    top,
    left,
    width: size,
    height: size,
  }),
  hub: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: sizes.indicatorDot,
    height: sizes.indicatorDot,
    marginTop: `calc(${sizes.indicatorDot} / -2)`,
    marginLeft: `calc(${sizes.indicatorDot} / -2)`,
    borderRadius: radii.full,
    backgroundColor: colors.accent,
  },
  item: {
    position: 'absolute',
    transform: 'translate(-50%, -50%)',
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minWidth: sizes.touchTarget,
    height: sizes.touchTarget,
    paddingLeft: spacing.xs,
    paddingRight: spacing.xs,
    borderRadius: radii.full,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderStrong,
    backgroundColor: {default: colors.bgElevated, ':hover': colors.bgCardHover},
    color: colors.text,
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSizeSm,
    cursor: 'pointer',
    outlineStyle: {default: 'none', ':focus-visible': 'solid'},
    outlineWidth: borders.focusRing,
    outlineColor: colors.accent,
    outlineOffset: borders.focusOffset,
  },
  itemPosition: (top: number, left: number, width: number) => ({
    top,
    left,
    width,
  }),
  itemDanger: {color: colors.errorText},
  itemHighlighted: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
    color: colors.accentContrast,
  },
  itemDisabled: {
    color: colors.textDisabled,
    cursor: 'not-allowed',
    borderStyle: 'dashed',
  },
  label: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
})
