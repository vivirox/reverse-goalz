import { SyncManager } from "@/utils/syncManager"

describe('Background Sync', () => {
  it('should register sync task', async () => {
    await SyncManager.registerSync()
    const registration = await navigator.serviceWorker.ready

    if ('sync' in registration) {
      const syncManager = registration.sync as SyncManager
      const tags = await syncManager.getTags()
      expect(tags).toContain('sync-goals')
    } else {
      throw new Error('Background Sync is not supported')
    }
  })
})
