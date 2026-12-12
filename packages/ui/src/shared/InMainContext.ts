import {createContext} from 'react'

/**
 * True inside `AppShell.Main`, which is the page's one `main` landmark. A
 * `PageShell` reads it and renders a `div` instead of a second `main`. React
 * context crosses portals, so a PageShell in a Dialog under Main is a `div` too.
 */
export const InMainContext = createContext(false)
