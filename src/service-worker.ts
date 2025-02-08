/// <reference lib="webworker" />
declare const self: ServiceWorkerGlobalScope;

// Basic service worker registration
self.addEventListener('install', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.open('v1').then((cache) => {
      return cache.addAll([
        '/',
        '/index.html',
        '/manifest.json'
      ]);
    })
  );
});
