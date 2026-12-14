import {describe, expect, it} from 'vitest'
import {
  DEAD_ZONE_PX,
  clampCenter,
  itemCenter,
  pickByAngle,
  layoutRing,
  stepEnabled,
} from '../src/components/RadialMenu/geometry'

const none = () => false

// Two pills are apart when their rects are separated on at least one axis.
function smallestRectGap(count: number, radius: number, itemWidth: number): number {
  const centers = Array.from({length: count}, (_, index) => {
    const angle = (2 * Math.PI * index) / count
    return {x: radius * Math.sin(angle), y: -radius * Math.cos(angle)}
  })
  let smallest = Infinity
  for (const [i, first] of centers.entries()) {
    for (const second of centers.slice(i + 1)) {
      const horizontal = Math.abs(first.x - second.x) - itemWidth
      const vertical = Math.abs(first.y - second.y) - 44
      smallest = Math.min(smallest, Math.max(horizontal, vertical))
    }
  }
  return smallest
}

describe('layoutRing', () => {
  it('keeps pills 4 px apart for 2 to 8 items, wide and narrow', () => {
    for (const width of [1280, 360]) {
      for (let count = 2; count <= 8; count += 1) {
        const {radius, itemWidth} = layoutRing(count, {width, height: 640})
        expect(smallestRectGap(count, radius, itemWidth)).toBeGreaterThanOrEqual(4)
        expect(itemWidth).toBeGreaterThanOrEqual(44)
        expect(2 * (radius + itemWidth / 2)).toBeLessThanOrEqual(width)
      }
    }
  })
})

describe('itemCenter', () => {
  it('puts item 0 straight up and runs clockwise', () => {
    const center = {x: 100, y: 100}
    const top = itemCenter(0, 4, 50, center)
    const right = itemCenter(1, 4, 50, center)
    expect(top.x).toBeCloseTo(100)
    expect(top.y).toBeCloseTo(50)
    expect(right.x).toBeCloseTo(150)
    expect(right.y).toBeCloseTo(100)
  })
})

describe('clampCenter', () => {
  const viewport = {width: 360, height: 640}

  it('leaves a point with room alone', () => {
    expect(clampCenter({x: 180, y: 320}, viewport, 70, 72)).toEqual({x: 180, y: 320})
  })

  it('keeps every pill inside the viewport at each corner', () => {
    for (let count = 2; count <= 8; count += 1) {
      const {radius, itemWidth} = layoutRing(count, viewport)
      for (const point of [
        {x: 0, y: 0},
        {x: 360, y: 0},
        {x: 0, y: 640},
        {x: 360, y: 640},
      ]) {
        const center = clampCenter(point, viewport, radius, itemWidth)
        for (let index = 0; index < count; index += 1) {
          const itemCentre = itemCenter(index, count, radius, center)
          expect(itemCentre.x - itemWidth / 2).toBeGreaterThanOrEqual(0)
          expect(itemCentre.x + itemWidth / 2).toBeLessThanOrEqual(viewport.width)
          expect(itemCentre.y - 22).toBeGreaterThanOrEqual(0)
          expect(itemCentre.y + 22).toBeLessThanOrEqual(viewport.height)
        }
      }
    }
  })

  it('centres the ring when the viewport is too small for it', () => {
    expect(clampCenter({x: 5, y: 5}, {width: 100, height: 100}, 70, 72)).toEqual({x: 50, y: 50})
  })
})

describe('pickByAngle', () => {
  const center = {x: 0, y: 0}
  const far = 100

  it('picks the item in each compass direction with 4 items', () => {
    const at = (x: number, y: number) => pickByAngle(center, {x: x * far, y: y * far}, 4, none)
    expect(at(0, -1)).toBe(0)
    expect(at(1, 0)).toBe(1)
    expect(at(0, 1)).toBe(2)
    expect(at(-1, 0)).toBe(3)
  })

  it('picks the diagonals with 8 items', () => {
    const at = (x: number, y: number) => pickByAngle(center, {x: x * far, y: y * far}, 8, none)
    expect(at(1, -1)).toBe(1)
    expect(at(1, 1)).toBe(3)
    expect(at(-1, 1)).toBe(5)
    expect(at(-1, -1)).toBe(7)
    expect(at(-0.1, -1)).toBe(0)
  })

  it('picks nothing inside the dead zone', () => {
    expect(pickByAngle(center, {x: 0, y: -(DEAD_ZONE_PX - 1)}, 4, none)).toBeNull()
  })

  it('skips a disabled item and takes the nearest enabled one', () => {
    expect(pickByAngle(center, {x: 0, y: -far}, 4, (i) => i === 0)).not.toBe(0)
    expect(pickByAngle(center, {x: 0, y: -far}, 4, () => true)).toBeNull()
  })
})

describe('stepEnabled', () => {
  it('wraps and skips disabled items', () => {
    const disabled = (i: number) => i === 1
    expect(stepEnabled(null, 1, 4, disabled)).toBe(0)
    expect(stepEnabled(0, 1, 4, disabled)).toBe(2)
    expect(stepEnabled(3, 1, 4, disabled)).toBe(0)
    expect(stepEnabled(0, -1, 4, disabled)).toBe(3)
    expect(stepEnabled(null, -1, 4, disabled)).toBe(3)
    expect(stepEnabled(0, 1, 4, () => true)).toBeNull()
  })
})
