describe('Push Notifications', () => {
  it('should subscribe to push notifications', async () => {
    const subscription = await initializeNotifications()
    expect(subscription).toBeDefined()
  })
})
async function initializeNotifications() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        throw new Error('Push notifications are not supported');
    }

    try {
        const registration = await navigator.serviceWorker.register('/service-worker.js');
        const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: 'YOUR_PUBLIC_VAPID_KEY'
        });
        
        return subscription;
    } catch (error) {
        console.error('Failed to initialize notifications:', error);
        throw error;
    }
}

