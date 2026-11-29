import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

// devWarnOnce keeps a module-level registry and reads NODE_ENV when it loads:
// each case loads a fresh copy.
async function load() {
  vi.resetModules()
  return import('../src/components/Field/rowLabel')
}

describe('rowLabelOf', () => {
  it('prefers errorLabel, then the label text without its necessity suffix', async () => {
    const {rowLabelOf} = await load()
    expect(rowLabelOf('Date', 'Day (required)', 'label', true)).toBe('Date')
    expect(rowLabelOf(undefined, 'Day (required)', 'label', true)).toBe('Day')
    expect(rowLabelOf(undefined, 'Day', undefined, true)).toBe('Day')
    expect(rowLabelOf(undefined, undefined, 'label', true)).toBeUndefined()
  })

  it('keeps a label that does not end in the suffix whole', async () => {
    const {rowLabelOf} = await load()
    expect(rowLabelOf(undefined, 'Departure day', 'label', true)).toBe('Departure day')
  })
})

describe('warnIfUnnamedRowField', () => {
  let warn: ReturnType<typeof vi.spyOn>
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    warn.mockRestore()
    vi.unstubAllEnvs()
  })

  it('stays quiet for a Field with a name', async () => {
    const {warnIfUnnamedRowField} = await load()
    warnIfUnnamedRowField('Date', 'f-control')
    expect(warn).not.toHaveBeenCalled()
  })

  it('warns once, naming the control and the fixes, for one with none', async () => {
    const {warnIfUnnamedRowField} = await load()
    warnIfUnnamedRowField(undefined, 'f-control')
    warnIfUnnamedRowField(undefined, 'g-control')
    expect(warn).toHaveBeenCalledTimes(1)
    const message = String(warn.mock.calls[0][0])
    expect(message).toContain('[greenrack-ui Field.Row]')
    expect(message).toContain('f-control')
    expect(message).toMatch(/Field\.Label.*errorLabel.*aria-label/)
  })

  it('stays quiet in production', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    const {warnIfUnnamedRowField} = await load()
    warnIfUnnamedRowField(undefined, 'f-control')
    expect(warn).not.toHaveBeenCalled()
  })
})
