// --- Dev-only warn registry ---
//
// One-shot per warning code per process: long-running dev sessions
// shouldn't drown the console on every re-render of a misused component.
import {isProduction} from './isProduction'

const IS_PROD = isProduction()
const warned = new Set<string>()

/** Warn once, outside production, as `[greenrack-ui <scope>] <message>`. */
export function devWarnOnce(scope: string, code: string, message: string): void {
  const key = `${scope}:${code}`
  if (IS_PROD || warned.has(key)) return
  warned.add(key)

  console.warn(`[greenrack-ui ${scope}] ${message}`)
}
