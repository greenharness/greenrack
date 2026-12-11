import {
  Children,
  type ComponentProps,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
} from 'react'
import {html} from 'react-strict-dom'
import type {SpacingToken} from '@greenharness/greenrack-tokens/keys'
import {SIZES_PX} from '@greenharness/greenrack-tokens/keys'
import {typePresets} from '@greenharness/greenrack-tokens/tokens/type-presets.css'
import {Text} from '../Text/Text'
import {isNative} from '../../platform'
import {styles} from './styles.css'
import {useFontScale} from './useFontScale'

/* OrderedList — a short numbered list of text: "1. Open Settings", "2. …".
 * react-strict-dom resets list-style on every ol, and supports neither a CSS
 * counter nor ::marker on native, so each Item draws its own number in a cell
 * of its own. On the web the number is aria-hidden: the explicit role="list"
 * keeps the "1 of 5" position announcement (Safari drops it once list-style is
 * none). React Native announces no list position, so there the number stays
 * in the accessibility tree. */

export type OrderedListVariant = 'bodySm' | 'bodyMd'

interface ItemPosition {
  ordinal: number
  variant: OrderedListVariant
}

// One provider per child of Root, holding that child's number: an Item reads
// it however deep it is wrapped, and outside a Root there is none.
const ItemContext = createContext<ItemPosition | null>(null)

// The same spacing keys as Stack's gap, mapped to this list's own styles.
const gapMap = {
  xs: styles.gapXs,
  sm: styles.gapSm,
  ms: styles.gapMs,
  md: styles.gapMd,
  lg: styles.gapLg,
  xl: styles.gapXl,
  xxl: styles.gapXxl,
  xxxl: styles.gapXxxl,
} as const satisfies Record<SpacingToken, unknown>

// --- Root ---

interface RootProps {
  /** The number of the first item. Default 1. */
  start?: number
  /** Space between items, from the spacing scale (Stack's `gap`). Default `xs`. */
  gap?: SpacingToken
  /** Type preset of the numbers and the text alike. Default `bodyMd`. */
  variant?: OrderedListVariant
  /**
   * `OrderedList.Item`s. Each element child is numbered by its position;
   * `false`, `null` and bare text are skipped, and a Fragment counts as one
   * item. A component of your own that wraps an Item renders exactly one.
   */
  children: ReactNode
}

function Root({start = 1, gap = 'xs', variant = 'bodyMd', children}: RootProps) {
  return (
    <html.ol role="list" style={[styles.root, gapMap[gap]]}>
      {Children.toArray(children)
        .filter(isValidElement)
        .map((child, i) => (
          // Children.toArray gives every element a key.
          <ItemContext.Provider key={child.key} value={{ordinal: start + i, variant}}>
            {child}
          </ItemContext.Provider>
        ))}
    </html.ol>
  )
}

// --- Item ---

interface ItemProps {
  /**
   * Marks the current step of a sequence (`"step"`) for assistive tech only:
   * it draws nothing, so a visible list shows the current step itself.
   * Forwarded to the list item on the web; react-strict-dom 0.0.55 drops it
   * on native.
   */
  'aria-current'?: ComponentProps<typeof html.li>['aria-current']
  /** The item's text: any node, so a translated string with markup works. */
  children: ReactNode
}

function Item({'aria-current': ariaCurrent, children}: ItemProps) {
  const position = useContext(ItemContext)
  if (!position) throw new Error('OrderedList.Item must be used within OrderedList.Root')
  const {ordinal, variant} = position
  // Text scales twice on a device: react-strict-dom resolves `rem` as
  // fontScale * 16 * value and its native Text keeps allowFontScaling, so the
  // system scale applies again. The cell follows the text: fontScale squared.
  // holds-until: react-strict-dom (0.0.55 today) resolves rem without fontScale,
  // or its native Text sets allowFontScaling={false}; then the cell is linear again.
  const fontScale = useFontScale()
  const markerW = SIZES_PX.listMarkerW * fontScale ** 2
  return (
    <html.li role="listitem" aria-current={ariaCurrent} style={styles.item}>
      <html.div
        style={[
          styles.marker,
          typePresets[variant],
          isNative ? styles.markerNative(markerW) : styles.markerWeb,
        ]}
      >
        {/* One string child, "10.", not ["10", "."]: React Native renders
            each array entry as its own text node. */}
        <Text
          as="div"
          align="end"
          variant={variant}
          aria-hidden={isNative ? undefined : true}
        >{`${ordinal}.`}</Text>
      </html.div>
      <html.div style={[styles.content, typePresets[variant], !isNative && styles.contentWeb]}>
        {children}
      </html.div>
    </html.li>
  )
}

export const OrderedList = {
  Root,
  Item,
}
