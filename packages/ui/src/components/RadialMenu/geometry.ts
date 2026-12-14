// Pure geometry of the radial menu: where the ring sits, where each item is,
// and which item a drag points at. Angles are in radians, 0 at the top and
// growing clockwise, so item 0 is the one straight up.

export interface Point {
  x: number
  y: number
}

export interface Extent {
  width: number
  height: number
}

/** Pointer travel (px) inside which a release is a click, not a flick. */
export const DEAD_ZONE_PX = 24

/** The smallest ring radius, so two items never crowd the centre. */
const MIN_RADIUS_PX = 64

export const ITEM_HEIGHT_PX = 44
export const ITEM_MAX_WIDTH_PX = 96
const GAP_PX = 4
const MARGIN_PX = 8

/** Gap (px) between the closest two pill rects of a ring (negative when they overlap). */
function pillGap(count: number, radius: number, width: number): number {
  let min = Infinity
  const zero = {x: 0, y: 0}
  for (let i = 0; i < count; i += 1) {
    const first = itemCenter(i, count, radius, zero)
    for (let j = i + 1; j < count; j += 1) {
      const second = itemCenter(j, count, radius, zero)
      const gapX = Math.abs(first.x - second.x) - width
      const gapY = Math.abs(first.y - second.y) - ITEM_HEIGHT_PX
      min = Math.min(min, Math.max(gapX, gapY))
    }
  }
  return min
}

/**
 * Ring radius and pill width for `count` items: the radius grows until no two
 * pill rects come within GAP_PX, and the pill narrows (down to the 44 px touch
 * target) until the whole ring, with a margin, fits the viewport.
 */
export function layoutRing(count: number, viewport: Extent): {radius: number; itemWidth: number} {
  let width = ITEM_MAX_WIDTH_PX
  for (;;) {
    let radius = MIN_RADIUS_PX
    while (count > 1 && pillGap(count, radius, width) < GAP_PX) radius += 2
    const extent = 2 * (radius + width / 2) + 2 * MARGIN_PX
    const fits =
      extent <= viewport.width &&
      2 * (radius + ITEM_HEIGHT_PX / 2) + 2 * MARGIN_PX <= viewport.height
    if (fits || width <= ITEM_HEIGHT_PX) return {radius, itemWidth: width}
    width -= 4
  }
}

/** Centre of item `index` of `count` on a ring of `radius` around `center`. */
export function itemCenter(index: number, count: number, radius: number, center: Point): Point {
  const angle = (2 * Math.PI * index) / count
  return {
    x: center.x + radius * Math.sin(angle),
    y: center.y - radius * Math.cos(angle),
  }
}

/**
 * Moves `point` so a ring of `radius` around it, with pills of `itemWidth` x
 * ITEM_HEIGHT_PX (half of each sticks out past the ring) and MARGIN_PX of
 * air, stays inside the viewport. A viewport too small for the ring centres it.
 */
export function clampCenter(
  point: Point,
  viewport: Extent,
  radius: number,
  itemWidth: number,
): Point {
  const clamp = (value: number, size: number, reach: number) =>
    size < reach * 2 ? size / 2 : Math.min(Math.max(value, reach), size - reach)
  return {
    x: clamp(point.x, viewport.width, radius + itemWidth / 2 + MARGIN_PX),
    y: clamp(point.y, viewport.height, radius + ITEM_HEIGHT_PX / 2 + MARGIN_PX),
  }
}

/**
 * The item a drag from `center` to `pointer` points at: the enabled one whose
 * direction is closest to the drag angle. `null` while the pointer is inside
 * the dead zone, or when no item is enabled.
 */
export function pickByAngle(
  center: Point,
  pointer: Point,
  count: number,
  isDisabled: (index: number) => boolean,
  deadZone: number = DEAD_ZONE_PX,
): number | null {
  const dx = pointer.x - center.x
  const dy = pointer.y - center.y
  if (Math.hypot(dx, dy) < deadZone) return null
  const angle = (Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI)
  let best: number | null = null
  let bestDelta = Infinity
  for (let index = 0; index < count; index += 1) {
    if (isDisabled(index)) continue
    const raw = Math.abs(angle - (2 * Math.PI * index) / count)
    const delta = Math.min(raw, 2 * Math.PI - raw)
    if (delta < bestDelta) {
      best = index
      bestDelta = delta
    }
  }
  return best
}

/** The next enabled index from `from` in `step` (+1 or -1), wrapping; `from` itself when it is the only one. */
export function stepEnabled(
  from: number | null,
  step: 1 | -1,
  count: number,
  isDisabled: (index: number) => boolean,
): number | null {
  const start = from ?? (step === 1 ? -1 : count)
  for (let n = 1; n <= count; n += 1) {
    const index = (((start + step * n) % count) + count) % count
    if (!isDisabled(index)) return index
  }
  return null
}
