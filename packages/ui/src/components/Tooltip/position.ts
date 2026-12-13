import {SPACING_PX} from '@greenharness/greenrack-tokens/keys'

/** Gap between the trigger and the popup: `spacing.xs`, the margin the popup had before it was portalled. */
export const OFFSET = SPACING_PX.xs
/** Room kept between the popup and each viewport edge: `spacing.xs`, which styles.css.ts's `maxWidth` takes twice. */
export const VIEWPORT_MARGIN = SPACING_PX.xs

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface TooltipRect {
  top: number
  left: number
  width: number
  height: number
}

export interface TooltipSize {
  width: number
  height: number
}

interface Input {
  anchor: TooltipRect
  popup: TooltipSize
  viewport: TooltipSize
  placement: TooltipPlacement
  /** Gap between the anchor and the popup. */
  offset: number
  /** Room kept between the popup and the viewport's edges. */
  margin: number
}

const OPPOSITE: Record<TooltipPlacement, TooltipPlacement> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
}

/** Clamp `start` so a box of `size` stays inside `[margin, limit - margin]`; its start wins when it cannot fit. */
function clamp(start: number, size: number, limit: number, margin: number) {
  return Math.max(margin, Math.min(start, limit - margin - size))
}

/** The side to use: the requested one, its opposite when only that fits, else (left or right fitting neither) above or below, where the clamp keeps it on screen. */
function resolvePlacement(placement: TooltipPlacement, fits: Record<TooltipPlacement, boolean>) {
  if (fits[placement]) return placement
  if (fits[OPPOSITE[placement]]) return OPPOSITE[placement]
  if (placement === 'left' || placement === 'right')
    return fits.top || !fits.bottom ? 'top' : 'bottom'
  return placement
}

// Pure placement: the popup goes on the requested side of the anchor, flips to
// the opposite side when it does not fit there and does fit there, and is
// centred on the anchor along the other axis, clamped into the viewport. A
// left or right popup that fits on neither side goes above (or below) instead:
// only the vertical sides clamp its width into the viewport.
export function computeTooltipPosition({
  anchor,
  popup,
  viewport,
  placement,
  offset,
  margin,
}: Input): {top: number; left: number; placement: TooltipPlacement} {
  const fits: Record<TooltipPlacement, boolean> = {
    top: anchor.top - offset - popup.height >= margin,
    bottom: anchor.top + anchor.height + offset + popup.height <= viewport.height - margin,
    left: anchor.left - offset - popup.width >= margin,
    right: anchor.left + anchor.width + offset + popup.width <= viewport.width - margin,
  }
  const resolved = resolvePlacement(placement, fits)

  if (resolved === 'top' || resolved === 'bottom') {
    const top =
      resolved === 'top' ? anchor.top - offset - popup.height : anchor.top + anchor.height + offset
    const left = clamp(
      anchor.left + (anchor.width - popup.width) / 2,
      popup.width,
      viewport.width,
      margin,
    )
    return {top, left, placement: resolved}
  }
  const left =
    resolved === 'left' ? anchor.left - offset - popup.width : anchor.left + anchor.width + offset
  const top = clamp(
    anchor.top + (anchor.height - popup.height) / 2,
    popup.height,
    viewport.height,
    margin,
  )
  return {top, left, placement: resolved}
}

/** True when no part of the anchor is inside the viewport. */
export function isOutsideViewport(anchor: TooltipRect, viewport: TooltipSize) {
  return (
    anchor.top + anchor.height <= 0 ||
    anchor.left + anchor.width <= 0 ||
    anchor.top >= viewport.height ||
    anchor.left >= viewport.width
  )
}
