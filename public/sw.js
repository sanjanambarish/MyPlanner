const CACHE_NAME = 'bloomday-offline-v2';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(['/', '/index.html'])).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Receive real Web Push notifications EVEN WHEN THE APP TAB IS CLOSED!
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Bloomday Gentle Reminder',
    body: 'Pip has a calm reminder waiting for you!',
    tag: 'bloomday-reminder',
    url: '/',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  const options = {
    body: payload.body,
    icon: '/penguin-companion.jpg',
    badge: '/penguin-companion.jpg',
    tag: payload.tag || `bloom-${Date.now()}`,
    renotify: true,
    requireInteraction: Boolean(payload.requireInteraction),
    data: { url: payload.url || '/', route: payload.route || 'today' },
    actions: [
      { action: 'open', title: 'Open Bloomday' },
      { action: 'dismiss', title: 'Thank you, Pip' },
    ],
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

// Also allow showing notifications dispatched directly from active client via SW
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_LOCAL_NOTIFICATION') {
    const { title, body, tag, route } = event.data;
    event.waitUntil(
      self.registration.showNotification(title || 'Bloomday Reminder', {
        body: body || '',
        icon: '/penguin-companion.jpg',
        badge: '/penguin-companion.jpg',
        tag: tag || `bloom-local-${Date.now()}`,
        renotify: true,
        data: { url: '/', route: route || 'today' },
      })
    );
  }
});

// Clicking the OS notification focuses or reopens Bloomday!
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;

  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({
            type: 'NOTIFICATION_CLICKED',
            route: event.notification.data?.route || 'today',
          });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.url.includes('/api/')) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetched = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetched;
    })
  );
});
