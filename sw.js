// Service worker: permite instalar la app y usarla sin internet.
// Sube el número de versión cada vez que publiques cambios.
const VERSION = 'buho-focus-v16';
const SHELL = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest', 'firebase-config.js',
  'js/app.js', 'js/store.js', 'js/plans.js', 'js/stats.js', 'js/clock.js', 'js/faces.js', 'js/projects.js', 'js/i18n.js', 'js/mascots.js', 'js/audio.js', 'js/music.js', 'js/sync.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Comparte dominio con el widget de Lienzo Web: ese va siempre directo a la red.
  if (url.pathname.startsWith('/lienzo-web/')) return;
  const sameOrigin = url.origin === self.location.origin;
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !fonts) return; // Firebase y Google van directo a la red.

  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: sameOrigin });
      // Fuentes: primero lo guardado (no cambian).
      if (fonts && cached) return cached;
      // App: primero la red, para ver siempre la versión más nueva;
      // sin internet se usa lo guardado.
      try {
        const res = await fetch(req, sameOrigin ? { cache: 'no-cache' } : undefined);
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
        return res;
      } catch {
        return cached || Response.error();
      }
    })
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) if ('focus' in c) return c.focus();
      return self.clients.openWindow('./');
    })
  );
});
