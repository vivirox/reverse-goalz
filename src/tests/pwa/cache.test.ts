describe('Cache Strategy', () => {
  it('should cache static assets', async () => {
    const cache = await caches.open('reverse-engineer-goals-v1')
    const cachedAssets = await cache.keys()
    expect(cachedAssets.length).toBeGreaterThan(0)
  })
})
