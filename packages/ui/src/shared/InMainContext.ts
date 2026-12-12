import {createContext} from 'react'

/**
 * True inside `AppShell.Main`, which is the page's one `main` landmark. A
 * `PageShell` reads it and renders a `div` instead of a second `main`.
 */
export const InMainContext = createContext(false)
