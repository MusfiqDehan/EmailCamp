// Service Worker for Push Notifications
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

// Handle push notifications
self.addEventListener('push', (event) => {
  let data = {
    title: 'Campaign Update',
    body: 'Your campaign status has changed',
    icon: '/apple-touch-icon.png',
    badge: '/favicon.svg',
    tag: 'campaign-update',
    data: {},
    requireInteraction: false,
    actions: [],
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      data = {
        title: payload.title || data.title,
        body: payload.body || data.body,
        icon: payload.icon || data.icon,
        badge: payload.badge || data.badge,
        tag: payload.tag || data.tag,
        data: payload.data || {},
        requireInteraction: Boolean(payload.requireInteraction),
        actions: Array.isArray(payload.actions) ? payload.actions : [],
      };
    } catch {
      data.body = event.data.text();
    }
  }

  const notificationPromise = self.registration.showNotification(data.title, {
    body: data.body,
    icon: data.icon,
    badge: data.badge,
    tag: data.tag,
    data: data.data,
    requireInteraction: data.requireInteraction,
    actions: data.actions,
    vibrate: [200, 100, 200],
    timestamp: Date.now(),
  });

  event.waitUntil(notificationPromise);
});

// Handle notification clicks — restrict strictly to same-origin URLs
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const rawTarget = event.notification.data?.url || '/dashboard/campaigns';
  const baseUrl = self.location.origin;
  let safeUrl = new URL('/dashboard/campaigns', baseUrl).href;

  try {
    const parsed = new URL(rawTarget, baseUrl);
    if (parsed.origin === baseUrl) {
      safeUrl = parsed.href;
    }
  } catch {
    // Fall back to default dashboard route on malformed URL
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url === safeUrl && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(safeUrl);
      }
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
