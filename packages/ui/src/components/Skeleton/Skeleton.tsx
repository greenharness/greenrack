import {html} from 'react-strict-dom'
import {shape as styles} from './shape.css'
import {styles as motion} from './styles.css'

// ---------------------------------------------------------------------------
// Skeleton — a placeholder drawn where content will land, from tokens.
// Decorative: aria-hidden, so assistive technology hears nothing from it. Say
// that something is loading with a LiveRegion or `aria-busy` on the region.
// The pulse stops under prefers-reduced-motion (global reset); native is still.
// ---------------------------------------------------------------------------

export type SkeletonShape = 'line' | 'block' | 'circle'

export interface SkeletonProps {
  /** `line` is one row of text, `block` a card or image, `circle` an avatar. Defaults to `line`. */
  shape?: SkeletonShape
  /** How many text rows, `line` only (ignored otherwise; below 1 draws one); the last is shorter. Defaults to 1. */
  lines?: number
}

export function Skeleton({shape = 'line', lines = 1}: SkeletonProps) {
  const rows = Math.max(1, Math.floor(lines))
  if (shape === 'line' && rows > 1) {
    return (
      <html.div aria-hidden style={styles.stack}>
        {Array.from({length: rows}, (_, i) => (
          <html.div
            key={i}
            style={[styles.base, motion.pulsing, styles.line, i === rows - 1 && styles.lineLast]}
          />
        ))}
      </html.div>
    )
  }
  return <html.div aria-hidden style={[styles.base, motion.pulsing, styles[shape]]} />
}
