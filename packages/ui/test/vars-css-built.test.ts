import {existsSync, readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {describe, expect, it} from 'vitest'

// The generator-source test (public-vars.test.ts) cannot see what the build
// emits. This reads the built dist/vars.css. The unit job runs without a
// tokens build, so it skips when the file is absent; CI's build job sets
// REQUIRE_BUILT_VARS=1 after building, where absence fails.
const path = fileURLToPath(new URL('../../tokens/dist/vars.css', import.meta.url))
const required = process.env.REQUIRE_BUILT_VARS === '1'
const present = existsSync(path)

describe('built vars.css', () => {
  it.skipIf(!present && !required)('has the system canvas rule under a light OS', () => {
    expect(present, `${path} is missing: build @greenharness/greenrack-tokens first`).toBe(true)
    const css = readFileSync(path, 'utf8')
    const selector = "body:has(:where([data-theme='dark'][data-gr-scheme='system']))"
    const match = css.match(
      /@media \(prefers-color-scheme: light\) \{\s*body:has\(:where\(\[data-theme='dark'\]\[data-gr-scheme='system'\]\)\) \{([^}]*)\}\s*\}/,
    )
    expect(match, `no light-scheme rule for ${selector}`).not.toBeNull()
    const body = match?.[1] ?? ''
    expect(body).toMatch(/background-color:\s*\S/)
    expect(body).toMatch(/(?<![\w-])color:\s*\S/)
    expect(body).toContain('color-scheme: light')
    // After the per-theme canvas rules, so it wins by order.
    expect(css.indexOf("body:has([data-theme='light'])")).toBeGreaterThan(-1)
    expect(css.indexOf(selector)).toBeGreaterThan(css.indexOf("body:has([data-theme='light'])"))
  })
})
