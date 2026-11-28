import {useEffect} from 'react'

// One body scroll lock shared by every modal overlay (Dialog, a modal
// Drawer). Each overlay saving and restoring `overflow` on its own breaks when
// they close out of order: a Drawer that hands off to a Dialog restores the
// page behind the open Dialog, and the Dialog then restores `hidden` with
// nothing open. A count makes the order irrelevant: the first lock saves the
// page's own value, the last release puts it back.
let holders = 0
let saved = ''

function lockBodyScroll(): () => void {
  if (holders === 0) {
    saved = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }
  holders += 1
  let released = false
  return () => {
    // The release is idempotent: a second call to the same handle cannot take
    // another holder off the count.
    if (released) return
    released = true
    holders -= 1
    if (holders === 0) document.body.style.overflow = saved
  }
}

/**
 * Holds the shared body scroll lock for as long as it is mounted. Render it
 * only while the overlay should lock: `{present && <BodyScrollLock />}`.
 */
export function BodyScrollLock(): null {
  useEffect(lockBodyScroll, [])
  return null
}
