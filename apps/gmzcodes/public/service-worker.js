// Production still registers /service-worker.js from the previous Vite PWA.
// Keep this self-destroying worker at that URL so returning visitors replace
// the old Workbox worker. Do not delete this file until those installs are gone.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await self.caches.keys();

    await Promise.all(keys.map((key) => self.caches.delete(key)));
    await self.registration.unregister();

    const windowClients = await self.clients.matchAll({ type: 'window' });

    await Promise.all(windowClients.map((client) => client.navigate(client.url)));
  })());
});
