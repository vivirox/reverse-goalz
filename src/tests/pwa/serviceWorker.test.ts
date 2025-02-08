import { describe, it, expect } from 'vitest'

describe('Service Worker', () => {
  it('should register successfully', async () => {
    const registration = await navigator.serviceWorker.register('/service-worker.js')
    expect(registration.active).toBeTruthy()
  })
})
