import {useEffect, useRef} from 'react'

/**
 * Tells an overlay's owner that an exit has finished: once per `present` going
 * true to false, after `returnFocus` (the overlay's own focus hand-back) has
 * run. Dialog and Drawer, web and native, share it, so the order lives in one
 * place. A mount with `present` false reports nothing, and an exit cancelled
 * by a reopen never reaches `present` false.
 */
export function useExitComplete(
  present: boolean,
  onExitComplete: (() => void) | undefined,
  returnFocus?: () => void,
): void {
  // The latest callbacks: a new function each render is the one called. These
  // effects are declared before the firing effect, so a callback replaced in
  // the closing commit is already in the ref when it fires.
  const onExitCompleteRef = useRef(onExitComplete)
  const returnFocusRef = useRef(returnFocus)
  useEffect(() => {
    onExitCompleteRef.current = onExitComplete
    returnFocusRef.current = returnFocus
  })
  const wasPresentRef = useRef(present)
  useEffect(() => {
    if (wasPresentRef.current && !present) {
      returnFocusRef.current?.()
      onExitCompleteRef.current?.()
    }
    wasPresentRef.current = present
  }, [present])
}
