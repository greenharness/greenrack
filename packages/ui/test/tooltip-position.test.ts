import {describe, expect, it} from 'vitest'
import {computeTooltipPosition, isOutsideViewport} from '../src/components/Tooltip/position'

const viewport = {width: 800, height: 600}
const popup = {width: 100, height: 30}
// Anchor in open space: every side fits.
const anchor = {top: 300, left: 400, width: 40, height: 20}
const base = {anchor, popup, viewport, placement: 'top' as const, offset: 4, margin: 4}

describe('computeTooltipPosition', () => {
  it('places each side in open space, centred on the anchor', () => {
    expect(computeTooltipPosition(base)).toEqual({top: 266, left: 370, placement: 'top'})
    expect(computeTooltipPosition({...base, placement: 'bottom'})).toEqual({
      top: 324,
      left: 370,
      placement: 'bottom',
    })
    expect(computeTooltipPosition({...base, placement: 'left'})).toEqual({
      top: 295,
      left: 296,
      placement: 'left',
    })
    expect(computeTooltipPosition({...base, placement: 'right'})).toEqual({
      top: 295,
      left: 444,
      placement: 'right',
    })
  })

  it('flips top to bottom and bottom to top', () => {
    const nearTop = {...anchor, top: 10}
    expect(computeTooltipPosition({...base, anchor: nearTop}).placement).toBe('bottom')
    const nearBottom = {...anchor, top: 580}
    expect(
      computeTooltipPosition({...base, anchor: nearBottom, placement: 'bottom'}).placement,
    ).toBe('top')
  })

  it('flips left to right and right to left', () => {
    const nearLeft = {...anchor, left: 10}
    expect(computeTooltipPosition({...base, anchor: nearLeft, placement: 'left'})).toEqual({
      top: 295,
      left: 54,
      placement: 'right',
    })
    const nearRight = {...anchor, left: 740}
    expect(computeTooltipPosition({...base, anchor: nearRight, placement: 'right'})).toEqual({
      top: 295,
      left: 636,
      placement: 'left',
    })
  })

  it('moves a left or right popup that fits on neither side above, else below', () => {
    // A phone: 100px each side of the anchor, a 200px-wide popup.
    const phone = {width: 240, height: 600}
    const middle = {top: 300, left: 100, width: 40, height: 20}
    const wide = {width: 200, height: 30}
    const left = computeTooltipPosition({
      ...base,
      viewport: phone,
      anchor: middle,
      popup: wide,
      placement: 'left',
    })
    expect(left).toEqual({top: 266, left: 20, placement: 'top'})
    const atTop = {...middle, top: 10}
    expect(
      computeTooltipPosition({
        ...base,
        viewport: phone,
        anchor: atTop,
        popup: wide,
        placement: 'right',
      }).placement,
    ).toBe('bottom')
  })

  it('keeps the requested side when neither side fits', () => {
    const tall = {width: 100, height: 400}
    expect(computeTooltipPosition({...base, popup: tall}).placement).toBe('top')
    expect(computeTooltipPosition({...base, popup: tall, placement: 'bottom'}).placement).toBe(
      'bottom',
    )
  })

  it('clamps the horizontal axis at both viewport edges', () => {
    // Trigger at the right edge (the AppShell page-mode case): centred, the
    // popup would end at 815; it ends at the margin instead.
    const atRight = {...anchor, left: 770}
    expect(computeTooltipPosition({...base, anchor: atRight}).left).toBe(696)
    const atLeft = {...anchor, left: 0}
    expect(computeTooltipPosition({...base, anchor: atLeft}).left).toBe(4)
  })

  it('clamps the vertical axis at both viewport edges for left and right', () => {
    const tall = {width: 100, height: 200}
    const atTop = {...anchor, top: 0}
    expect(
      computeTooltipPosition({...base, anchor: atTop, popup: tall, placement: 'right'}).top,
    ).toBe(4)
    const atBottom = {...anchor, top: 580}
    expect(
      computeTooltipPosition({...base, anchor: atBottom, popup: tall, placement: 'left'}).top,
    ).toBe(396)
  })

  it('keeps the start at the margin for a popup wider or taller than the viewport', () => {
    const wide = {width: 1000, height: 30}
    expect(computeTooltipPosition({...base, popup: wide}).left).toBe(4)
    const taller = {width: 100, height: 700}
    expect(computeTooltipPosition({...base, popup: taller, placement: 'right'}).top).toBe(4)
  })
})

describe('isOutsideViewport', () => {
  it('is true only when no part of the anchor is on screen', () => {
    expect(isOutsideViewport(anchor, viewport)).toBe(false)
    expect(isOutsideViewport({...anchor, top: -25}, viewport)).toBe(true)
    expect(isOutsideViewport({...anchor, top: -15}, viewport)).toBe(false)
    expect(isOutsideViewport({...anchor, top: 600}, viewport)).toBe(true)
    expect(isOutsideViewport({...anchor, left: -40}, viewport)).toBe(true)
    expect(isOutsideViewport({...anchor, left: 800}, viewport)).toBe(true)
  })
})
