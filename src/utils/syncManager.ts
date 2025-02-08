export class SyncManager {
  getTags() {
      throw new Error("Method not implemented.")
  }
  static async registerSync() {
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      const registration = await navigator.serviceWorker.ready

      if ('sync' in registration) {
        await (registration.sync as SyncManager).register('sync-goals')
      }
    }
  }
    register(arg0: string) {
        throw new Error("Method not implemented.")
    }
}
