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
    // A guard against a double release; React calls an effect cleanup once.
    if (released) return
    released = true
    holders -= 1
    if (holders === 0) document.body.style.overflow = saved
  }
}

/** Holds the shared body scroll lock while `active`. */
export function useBodyScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return
    return lockBodyScroll()
  }, [active])
}
