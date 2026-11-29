import {
  type ReactNode,
  type RefObject,
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {createPortal} from 'react-dom'
import {html} from 'react-strict-dom'
import {Cluster} from '../Cluster/Cluster'
import type {RowSlot} from './FieldContext'
import type {RowErrorProps, RowProps, RowSlotState} from './FieldRowTypes'
import {styles} from './styles.css'

// A row of Fields shows its errors in one line under the whole row, in the
// row's own flow, so a long message wraps instead of covering what follows and
// the inputs never move. The line is a live region mounted empty: each erring
// Field adds its own span (keeping its element and `errorId`, so the control's
// `aria-describedby` still resolves) in the order the Fields sit in the page,
// and a second error announces only itself (`aria-atomic={false}`).

interface RowContextValue {
  line: HTMLElement | null
  onSlot: (delta: number) => void
}

const RowContext = createContext<RowContextValue | null>(null)

// The Field a slot belongs to, to keep the line in the Fields' page order.
const owners = new WeakMap<Element, HTMLElement>()

/** A row of Fields (and a button): the controls wrap, and every Field's error
 *  shows in one line under the whole row, each message led by its field's
 *  label. */
export function Row({gap = 'sm', children}: RowProps) {
  const [line, setLine] = useState<HTMLElement | null>(null)
  const [shown, setShown] = useState(0)
  const onSlot = useCallback((delta: number) => setShown((count) => count + delta), [])
  // Stable once the line is mounted, so a message coming or going re-renders
  // the row's own line and no Field.
  const rowContext = useMemo(() => ({line, onSlot}), [line, onSlot])
  return (
    <RowContext.Provider value={rowContext}>
      <html.div style={styles.row}>
        <Cluster gap={gap} align="end">
          {children}
        </Cluster>
        <html.div
          ref={setLine}
          role="alert"
          aria-atomic={false}
          style={[styles.rowLine, shown > 0 && styles.rowLineShown]}
        />
      </html.div>
    </RowContext.Provider>
  )
}

/** A Field reads the row it sits in, and a Field inside it does not: a form in
 *  a popover opened from a row keeps its own errors. */
export function RowBoundary({children}: {children: ReactNode}) {
  return <RowContext.Provider value={null}>{children}</RowContext.Provider>
}

/** The slot a Field's error takes in its row's line while `active`: the span
 *  that carries the Field's `errorId`. A Field that only inherits the row through
 *  a portal (the popup of a Popover opened from the row) is not in the row, and
 *  keeps its error where it is. `rootRef` goes on the Field's outermost element. */
export function useRowSlot(
  errorId: string,
  controlId: string,
  active: boolean,
): RowSlotState<RefObject<HTMLDivElement | null>> {
  const row = useContext(RowContext)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [slot, setSlot] = useState<RowSlot | null>(null)
  // Unknown until the Field is in the page; a layout effect settles it before paint.
  const [inside, setInside] = useState(true)
  const [fallbackLabel, setFallbackLabel] = useState<string | undefined>()
  const line = row?.line ?? null
  const onSlot = row?.onSlot
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!line || !root) return
    setInside(line.parentElement?.contains(root) ?? false)
  }, [line])
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!active || !line || !root || !onSlot) return
    // Not yet known to be in the row, or only in it through a portal: leave the line alone.
    if (!line.parentElement?.contains(root)) return
    setFallbackLabel(accessibleName(controlId))
    const span = document.createElement('span')
    span.id = errorId
    owners.set(span, root)
    const after = [...line.children].find((child) => {
      const owner = owners.get(child)
      return (
        owner !== undefined &&
        owner.compareDocumentPosition(root) & Node.DOCUMENT_POSITION_PRECEDING
      )
    })
    line.insertBefore(span, after ?? null)
    onSlot(1)
    setSlot(span as unknown as RowSlot)
    return () => {
      span.remove()
      onSlot(-1)
      setSlot(null)
    }
  }, [active, line, onSlot, errorId, controlId])
  return {rootRef, inRow: row !== null && inside, slot, fallbackLabel}
}

/** The control's own name, for a Field with no label text to lead its message:
 *  its `aria-label`, else the text of what its `aria-labelledby` names. */
function accessibleName(controlId: string): string | undefined {
  const control = document.getElementById(controlId)
  const label = control?.getAttribute('aria-label')
  if (label) return label
  const ids = control?.getAttribute('aria-labelledby')?.split(/\s+/) ?? []
  const text = ids
    .map((id) => document.getElementById(id)?.textContent?.trim())
    .filter(Boolean)
    .join(' ')
  return text || undefined
}

const ENDS_IN_STOP = /[.!?]$/

/** A message ends in punctuation, so two read one after the other, in the line
 *  and aloud, as two sentences. */
function sentence(text: string | number): string {
  const message = String(text)
  return ENDS_IN_STOP.test(message.trim()) ? message : `${message}.`
}

/** The message in its Field's slot, led by the field's label. A plain string
 *  gets its stop from its text. Any other message (a component, or text mixed
 *  with one) has text only the DOM knows: it sits in its own element, a layout
 *  effect reads that element (never the slot, which holds the label and the
 *  added stop, so the decision cannot flip) and adds a stop only when none is
 *  there. A message that ends in one is never changed in the live line; one
 *  that does not gets a single append before paint. The effect runs whenever the
 *  message element changes: a message that rewrites its own text later may keep a stale decision
 *  (a missing or an extra stop, never a doubled one). */
export function RowError({slot, label, children}: RowErrorProps) {
  const plain = typeof children === 'string' || typeof children === 'number'
  const bodyRef = useRef<HTMLSpanElement>(null)
  const [needsStop, setNeedsStop] = useState(false)
  // `children` is a new element whenever the message's owner renders, so this runs
  // as often as the message can change.
  useLayoutEffect(() => {
    if (plain) return
    const text = bodyRef.current?.textContent?.trim() ?? ''
    setNeedsStop(text !== '' && !ENDS_IN_STOP.test(text))
  }, [plain, children])
  return createPortal(
    <>
      {label ? `${label}: ` : null}
      {plain ? (
        sentence(children)
      ) : (
        <>
          <html.span ref={bodyRef}>{children}</html.span>
          {needsStop ? '.' : null}
        </>
      )}{' '}
    </>,
    slot as unknown as HTMLElement,
  )
}
