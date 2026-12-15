import {useEffect} from 'react'

// Keep in sync with Dialog's FOCUSABLE.
export const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function tabbables(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) =>
      !(el instanceof HTMLInputElement && el.type === 'hidden') &&
      el.getClientRects().length > 0 &&
      getComputedStyle(el).visibility !== 'hidden',
  )
}

/**
 * Keeps Tab and Shift+Tab inside a modal panel: on its last (first) tabbable control they
 * wrap to the other end, and with focus on the panel itself or lost on `body` they enter at
 * the first (last) one. It acts only while focus is inside the panel, on it, or on `body`:
 * focus in a portalled layer (a Select or Menu popup, a Dialog above) is left alone.
 */
export function useFocusTrap(panel: HTMLElement | null, active: boolean) {
  useEffect(() => {
    if (!active || !panel) return
    const target = panel
    function move(el: HTMLElement) {
      el.focus({preventScroll: true})
      if (!target.contains(document.activeElement)) target.focus({preventScroll: true})
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return
      const current = document.activeElement
      const inside = current != null && target.contains(current)
      if (!inside && current != null && current !== document.body) return
      const list = tabbables(target)
      const first = list[0]
      const last = list[list.length - 1]
      if (!first || !last) {
        e.preventDefault()
        target.focus({preventScroll: true})
        return
      }
      if (e.shiftKey) {
        if (current === first || current === target || !inside) {
          e.preventDefault()
          move(last)
        }
      } else if (current === last || current === target || !inside) {
        e.preventDefault()
        move(first)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [active, panel])
}
