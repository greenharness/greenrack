import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
  useCallback,
  useId,
} from 'react'
import {createPortal} from 'react-dom'
import {html} from 'react-strict-dom'
import {usePortalMount} from '../ThemeProvider/ThemeProvider'
import {useEscapeLayer} from '../../shared/escapeStack'
import {FOCUSABLE} from '../../shared/focusTrap'
import {styles} from './styles.css'
import {
  OFFSET,
  VIEWPORT_MARGIN,
  computeTooltipPosition,
  isOutsideViewport,
  type TooltipPlacement,
} from './position'

// --- Context ---

type Placement = TooltipPlacement

interface TooltipContextValue {
  open: boolean
  show: () => void
  hide: () => void
  tooltipId: string
  placement: Placement
}

const TooltipContext = createContext<TooltipContextValue | null>(null)

function useTooltip() {
  const ctx = useContext(TooltipContext)
  if (!ctx) throw new Error('Tooltip compound components must be used within Tooltip.Root')
  return ctx
}

// --- Root ---

interface RootProps {
  children: ReactNode
  content: ReactNode
  /** Preferred side; the popup flips to the opposite side when it does not fit there. Default: `top`. */
  placement?: Placement
  delay?: number
}

/** Where the popup sits; `null` until it is first measured, or while the trigger is off-screen. */
type Coords = {top: number; left: number} | null

function Root({children, content, placement = 'top', delay = 300}: RootProps) {
  const [open, setOpen] = useState(false)
  const tooltipId = useId()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const anchorRef = useRef<HTMLDivElement | null>(null)
  const popupRef = useRef<HTMLDivElement | null>(null)
  const [coords, setCoords] = useState<Coords>(null)
  const mount = usePortalMount()

  const show = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setOpen(true), delay)
  }, [delay])

  const hide = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = null
    setOpen(false)
  }, [])

  // Escape dismisses a shown tooltip without moving focus (WCAG 1.4.13). It is
  // a layer of its own only while the popup is placed, so one hidden because
  // its trigger is off-screen takes no key. `preventDefault` keeps a layer
  // behind from closing on the same press, whichever listener runs first.
  const shown = open && coords !== null
  const isInnermostLayer = useEscapeLayer(shown)
  useEffect(() => {
    if (!shown) return

    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Escape' || e.defaultPrevented || !isInnermostLayer()) return
      e.preventDefault()
      hide()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [shown, hide, isInnermostLayer])

  // A trigger that unmounts during the delay must not open a dead tooltip.
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    },
    [],
  )

  // Measure before paint: the popup mounts hidden at 0,0, is placed here and
  // shown in the same commit. Re-measured on scroll (capture: any scrolling
  // ancestor) and resize; the listeners live as long as `open`, so a popup
  // hidden while its trigger is off-screen comes back when the trigger
  // scrolls back in.
  const updateRef = useRef<(() => void) | null>(null)
  useLayoutEffect(() => {
    if (!open) {
      updateRef.current = null
      setCoords(null)
      return
    }
    const update = () => {
      const anchor = anchorRef.current?.getBoundingClientRect()
      const popup = popupRef.current
      if (!anchor || !popup) return
      // The layout viewport without a classic scrollbar, which would cover a
      // popup clamped against `innerWidth`.
      const root = document.documentElement
      const viewport = {width: root.clientWidth, height: root.clientHeight}
      const rect = {top: anchor.top, left: anchor.left, width: anchor.width, height: anchor.height}
      if (isOutsideViewport(rect, viewport)) {
        setCoords(null)
        return
      }
      const next = computeTooltipPosition({
        anchor: rect,
        popup: {width: popup.offsetWidth, height: popup.offsetHeight},
        viewport,
        placement,
        offset: OFFSET,
        margin: VIEWPORT_MARGIN,
      })
      setCoords((prev) =>
        prev && prev.top === next.top && prev.left === next.left
          ? prev
          : {top: next.top, left: next.left},
      )
    }
    updateRef.current = update
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      updateRef.current = null
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open, placement])

  // After every render while open, measure again: new content can change the
  // popup's size. Cheap, and it settles: unchanged coordinates bail out.
  useLayoutEffect(() => {
    updateRef.current?.()
  })

  return (
    <TooltipContext.Provider value={{open, show, hide, tooltipId, placement}}>
      <html.div ref={anchorRef} style={styles.root}>
        {children}
        {open &&
          typeof document !== 'undefined' &&
          createPortal(
            <html.div
              ref={popupRef}
              id={tooltipId}
              role="tooltip"
              style={[
                styles.popup,
                coords ? styles.popupPosition(coords.top, coords.left) : styles.hidden,
              ]}
            >
              {content}
            </html.div>,
            mount ?? document.body,
          )}
      </html.div>
    </TooltipContext.Provider>
  )
}

// --- Trigger ---

interface TriggerProps {
  children: ReactNode
}

function Trigger({children}: TriggerProps) {
  const {open, show, hide, tooltipId} = useTooltip()
  const ref = useRef<HTMLDivElement | null>(null)

  // The description belongs to the control that takes focus, not to this
  // wrapper. A DOM effect, not a prop: the control can be nested in any child.
  // `children` is a dependency so that a re-render, which may rewrite the
  // control's own `aria-describedby`, adds the id again.
  useLayoutEffect(() => {
    if (!open || !ref.current) return
    const controls = Array.from(ref.current.querySelectorAll(FOCUSABLE))
    const ids = (el: Element) =>
      el.getAttribute('aria-describedby')?.split(/\s+/).filter(Boolean) ?? []
    for (const el of controls) {
      el.setAttribute('aria-describedby', [...ids(el), tooltipId].join(' '))
    }
    // The same nodes, not a second query: one disabled since no longer matches.
    return () => {
      for (const el of controls) {
        const rest = ids(el).filter((id) => id !== tooltipId)
        if (rest.length > 0) el.setAttribute('aria-describedby', rest.join(' '))
        else el.removeAttribute('aria-describedby')
      }
    }
  }, [open, tooltipId, children])

  return (
    <html.div ref={ref} onPointerEnter={show} onPointerLeave={hide} onFocus={show} onBlur={hide}>
      {children}
    </html.div>
  )
}

export const Tooltip = {
  Root,
  Trigger,
}
