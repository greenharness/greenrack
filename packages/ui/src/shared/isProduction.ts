// --- Is this a production build? ---
//
// The consumer's bundler decides, so the read must be the exact text every
// bundler replaces (Vite, webpack, esbuild and Metro all define it): after
// replacement it is `"production" === 'production'`. Two forms break that:
// an optional chain (`process.env?.…` is a different expression, so it is
// never replaced) and a `typeof process` guard (never replaced either, and
// false in a browser bundle, which has no `process`).
//
// An unbundled page with no `process` throws a ReferenceError here: caught,
// and read as development, so the warnings show and nothing crashes.

/** True when the build or the runtime says `NODE_ENV` is `production`. */
export function isProduction(): boolean {
  try {
    return process.env.NODE_ENV === 'production'
  } catch {
    return false
  }
}
