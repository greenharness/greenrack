import {
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import {createPortal} from 'react-dom'
import {html} from 'react-strict-dom'
import {styles} from './styles.css'
import {
  DEAD_ZONE_PX,
  clampCenter,
  itemCenter,
  layoutRing,
  pickByAngle,
  stepEnabled,
  type Point,
} from './geometry'
import {devWarnOnce} from '../../shared/devWarnOnce'
import {usePortalMount} from '../ThemeProvider/ThemeProvider'
import {usePopoverLayer} from '../Popover/PopoverLayerContext'

export interface RadialMenuItem {
  id: string
  /** The pill's text and the item's accessible name. */
  label: string
  icon?: ReactNode
  /** Shown but not available: skipped by flick and arrow keys, inert to a press. */
  disabled?: boolean
  /** `danger` paints the label as an error, for a destructive action. */
  tone?: 'danger'
}

export interface RadialMenuProps {
  /** 2 to 8 items, placed clockwise from the top. */
  items: RadialMenuItem[]
  onSelect: (id: string) => void
  /** Accessible name of the menu. */
  label: string
  onOpenChange?: (open: boolean) => void
  /** The canvas object the menu belongs to. A keyboard open needs a focusable child. */
  children: ReactNode
}

interface Placement {
  center: Point
  radius: number
  itemWidth: number
}

interface Press {
  pointerId: number
  origin: Point
  moved: boolean
  opened: boolean
  timer: ReturnType<typeof setTimeout> | null
  remove: () => void
}

const LONG_PRESS_MS = 500
const LONG_PRESS_SLOP_PX = 8
// A `contextmenu` event that follows a right press by less than this belongs to
// that press (Windows fires it after `pointerup`).
const CONTEXT_AFTER_PRESS_MS = 1000
const MAX_ITEMS = 8

/**
 * A ring of pills around a point, for the objects of a canvas. It opens on a
 * right click, a long press or the menu key, and a press-drag-release in an
 * item's direction selects it: `Menu`, but for something you point at.
 */
export function RadialMenu({items, onSelect, label, onOpenChange, children}: RadialMenuProps) {
  const visible = items.slice(0, MAX_ITEMS)
  const [placement, setPlacement] = useState<Placement | null>(null)
  const [highlighted, setHighlighted] = useState<number | null>(null)
  const menuId = useId()
  const popupRef = useRef<HTMLDivElement>(null)
  const returnFocusRef = useRef<Element | null>(null)
  const pressRef = useRef<Press | null>(null)
  const lastRightPressRef = useRef(0)
  const openRef = useRef(false)
  const highlightedRef = useRef<number | null>(null)
  const itemsRef = useRef(visible)
  const onSelectRef = useRef(onSelect)
  const onOpenChangeRef = useRef(onOpenChange)
  const mount = usePortalMount()
  const open = placement !== null
  usePopoverLayer(popupRef, {active: open})

  useEffect(() => {
    itemsRef.current = visible
    onSelectRef.current = onSelect
    onOpenChangeRef.current = onOpenChange
    highlightedRef.current = highlighted
  })

  useEffect(() => {
    if (items.length < 2 || items.length > MAX_ITEMS) {
      devWarnOnce(
        'RadialMenu',
        'item-count',
        `RadialMenu takes 2 to ${MAX_ITEMS} items; got ${items.length}. ${
          items.length < 2 ? 'It will not open.' : `The extra items are dropped.`
        }`,
      )
    }
  }, [items.length])

  const isDisabled = useCallback((index: number) => itemsRef.current[index]?.disabled === true, [])

  const close = useCallback((restoreFocus: boolean) => {
    if (!openRef.current) return
    openRef.current = false
    setPlacement(null)
    setHighlighted(null)
    onOpenChangeRef.current?.(false)
    const target = returnFocusRef.current
    returnFocusRef.current = null
    if (restoreFocus && target instanceof HTMLElement) target.focus()
  }, [])

  const select = useCallback(
    (index: number) => {
      const item = itemsRef.current[index]
      if (!item || item.disabled) return
      close(true)
      onSelectRef.current(item.id)
    },
    [close],
  )

  const openAt = useCallback((point: Point) => {
    const count = itemsRef.current.length
    if (count < 2 || openRef.current) return null
    const viewport = {
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
    }
    const {radius, itemWidth} = layoutRing(count, viewport)
    returnFocusRef.current = document.activeElement
    openRef.current = true
    setHighlighted(null)
    setPlacement({center: clampCenter(point, viewport, radius, itemWidth), radius, itemWidth})
    onOpenChangeRef.current?.(true)
    return point
  }, [])

  const endPress = useCallback(() => {
    const press = pressRef.current
    if (!press) return
    if (press.timer) clearTimeout(press.timer)
    press.remove()
    pressRef.current = null
  }, [])

  // Tracks one pointer on `window` from its press until it lifts, moves away
  // (touch, before the long press) or is taken over.
  const startPress = useCallback(
    (event: ReactPointerEvent, mode: 'right' | 'long') => {
      endPress()
      const origin = {x: event.clientX, y: event.clientY}
      const press: Press = {
        pointerId: event.pointerId,
        origin,
        moved: false,
        opened: false,
        timer: null,
        remove: () => undefined,
      }
      const pick = (e: PointerEvent) =>
        pickByAngle(
          origin,
          {x: e.clientX, y: e.clientY},
          itemsRef.current.length,
          isDisabled,
          DEAD_ZONE_PX,
        )
      const onMove = (e: PointerEvent) => {
        if (e.pointerId !== press.pointerId) return
        if (!press.opened) {
          if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > LONG_PRESS_SLOP_PX) {
            endPress()
          }
          return
        }
        const next = pick(e)
        setHighlighted((prev) => (prev === next ? prev : next))
      }
      const onUp = (e: PointerEvent) => {
        if (e.pointerId !== press.pointerId) return
        const wasOpened = press.opened
        const index = wasOpened ? pick(e) : null
        endPress()
        if (index !== null) select(index)
      }
      const onCancel = (e: PointerEvent) => {
        if (e.pointerId !== press.pointerId) return
        const wasOpened = press.opened
        endPress()
        if (wasOpened) close(true)
      }
      const onBlur = () => {
        const wasOpened = press.opened
        endPress()
        if (wasOpened) close(false)
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onCancel)
      window.addEventListener('lostpointercapture', onCancel as EventListener)
      window.addEventListener('blur', onBlur)
      press.remove = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onCancel)
        window.removeEventListener('lostpointercapture', onCancel as EventListener)
        window.removeEventListener('blur', onBlur)
      }
      pressRef.current = press
      if (mode === 'right') {
        press.opened = openAt(origin) !== null
      } else {
        press.timer = setTimeout(() => {
          press.timer = null
          press.opened = openAt(origin) !== null
          if (!press.opened) endPress()
        }, LONG_PRESS_MS)
      }
    },
    [close, endPress, isDisabled, openAt, select],
  )

  useEffect(() => endPress, [endPress])

  // A press outside the ring closes it.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (pressRef.current?.pointerId === e.pointerId) return
      if (popupRef.current?.contains(e.target as Node)) return
      close(false)
    }
    window.addEventListener('pointerdown', onDown, true)
    return () => window.removeEventListener('pointerdown', onDown, true)
  }, [open, close])

  // Unmounting while open still tells the owner it closed.
  useEffect(
    () => () => {
      if (openRef.current) {
        openRef.current = false
        onOpenChangeRef.current?.(false)
      }
    },
    [],
  )

  const handlePointerDown = (event: ReactPointerEvent) => {
    if (itemsRef.current.length < 2) return
    if (event.pointerType === 'mouse') {
      if (event.button === 2) {
        lastRightPressRef.current = Date.now()
        startPress(event, 'right')
      }
      return
    }
    if (event.button === 0) startPress(event, 'long')
  }

  const handleContextMenu = (event: ReactMouseEvent) => {
    event.preventDefault()
    if (openRef.current) return
    if (Date.now() - lastRightPressRef.current < CONTEXT_AFTER_PRESS_MS) return
    if (pressRef.current) return
    const keyboard = event.detail === 0 && event.clientX === 0 && event.clientY === 0
    if (keyboard) {
      const rect = (event.target as Element).getBoundingClientRect()
      openAt({x: rect.left + rect.width / 2, y: rect.top + rect.height / 2})
    } else {
      openAt({x: event.clientX, y: event.clientY})
    }
  }

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const count = itemsRef.current.length
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          setHighlighted((h) => stepEnabled(h, 1, count, isDisabled) ?? h)
          break
        case 'ArrowLeft':
        case 'ArrowUp':
          setHighlighted((h) => stepEnabled(h, -1, count, isDisabled) ?? h)
          break
        case 'Home':
          setHighlighted(stepEnabled(null, 1, count, isDisabled))
          break
        case 'End':
          setHighlighted(stepEnabled(null, -1, count, isDisabled))
          break
        case 'Enter':
        case ' ':
          if (highlightedRef.current !== null) select(highlightedRef.current)
          break
        case 'Escape':
          close(true)
          break
        case 'Tab':
          close(false)
          return
        default:
          return
      }
      event.preventDefault()
      event.stopPropagation()
    },
    [close, isDisabled, select],
  )

  // The ring takes focus so arrows, Enter and Escape reach it. The keydown is a
  // native listener on the popup for full KeyboardEvent access (as Menu).
  useEffect(() => {
    const popup = popupRef.current
    if (!open || !popup) return
    popup.focus({preventScroll: true})
    popup.addEventListener('keydown', handleKeyDown)
    return () => popup.removeEventListener('keydown', handleKeyDown)
  }, [open, handleKeyDown])

  const itemId = (index: number) => `${menuId}-${index}`

  return (
    <>
      <html.div
        style={styles.wrapper}
        onPointerDown={handlePointerDown}
        onContextMenu={handleContextMenu}
      >
        {children}
      </html.div>
      {placement && typeof document !== 'undefined'
        ? createPortal(
            <html.div
              ref={popupRef}
              id={menuId}
              role="menu"
              tabIndex={-1}
              aria-label={label}
              aria-activedescendant={highlighted === null ? undefined : itemId(highlighted)}
              onContextMenu={(event: ReactMouseEvent) => event.preventDefault()}
              style={[
                styles.ring,
                styles.ringPosition(
                  placement.center.y - placement.radius,
                  placement.center.x - placement.radius,
                  placement.radius * 2,
                ),
              ]}
            >
              <html.div style={styles.hub} />
              {visible.map((item, index) => {
                const at = itemCenter(index, visible.length, placement.radius, {
                  x: placement.radius,
                  y: placement.radius,
                })
                return (
                  <html.div
                    key={item.id}
                    id={itemId(index)}
                    role="menuitem"
                    aria-label={item.label}
                    aria-disabled={item.disabled || undefined}
                    onClick={() => select(index)}
                    onPointerEnter={item.disabled ? undefined : () => setHighlighted(index)}
                    style={[
                      styles.item,
                      styles.itemPosition(at.y, at.x, placement.itemWidth),
                      item.tone === 'danger' && styles.itemDanger,
                      highlighted === index && styles.itemHighlighted,
                      item.disabled && styles.itemDisabled,
                    ]}
                  >
                    {item.icon}
                    <html.span style={styles.label}>{item.label}</html.span>
                  </html.div>
                )
              })}
            </html.div>,
            mount ?? document.body,
          )
        : null}
    </>
  )
}
