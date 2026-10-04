import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadConfig(env: Record<string, string>) {
  vi.resetModules()
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value)
  return import('./config')
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('isLive', () => {
  it('uses sample data for everything by default', async () => {
    const { isLive, MOCKS_DISABLED } = await loadConfig({ VITE_USE_MOCKS: '', VITE_LIVE_FEATURES: '' })
    expect(MOCKS_DISABLED).toBe(false)
    expect(isLive('auth')).toBe(false)
    expect(isLive('myProfile')).toBe(false)
  })

  it('makes only the listed features live', async () => {
    const { isLive } = await loadConfig({ VITE_LIVE_FEATURES: ' auth , myProfile ' })
    expect(isLive('auth')).toBe(true)
    expect(isLive('myProfile')).toBe(true)
    expect(isLive('myClaims')).toBe(false)
  })

  it('makes everything live when mocks are disabled', async () => {
    const { isLive, MOCKS_DISABLED } = await loadConfig({ VITE_USE_MOCKS: 'false', VITE_LIVE_FEATURES: '' })
    expect(MOCKS_DISABLED).toBe(true)
    expect(isLive('anything')).toBe(true)
  })
})
