/// <reference lib="webworker" />
import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching'
import { registerRoute, NavigationRoute } from 'workbox-routing'
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'

declare const self: ServiceWorkerGlobalScope
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html'), { denylist: [/^\/api\//] }))
// Fotos de ejercicios (se piden de la web de free-exercise-db): cache-first, para verlas sin internet.
registerRoute(({ url }) => url.hostname === 'raw.githubusercontent.com' && url.pathname.includes('/free-exercise-db/'),
  new CacheFirst({ cacheName: 'ex-images', plugins: [new CacheableResponsePlugin({ statuses: [0, 200] }), new ExpirationPlugin({ maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 90 })] }))
registerRoute(({ url }) => url.pathname.startsWith('/api/off/'), new StaleWhileRevalidate({ cacheName: 'off' }))

self.addEventListener('message', e => { if (e.data?.type === 'SKIP_WAITING') self.skipWaiting() })

// --- Push sin payload: pedimos el texto al servidor; si falla, mensaje genérico y amable ---
function readKv(key: string): Promise<unknown> {
  return new Promise(resolve => {
    const open = indexedDB.open('svda')
    open.onerror = () => resolve(undefined)
    open.onsuccess = () => {
      try {
        const tx = open.result.transaction('kv', 'readonly')
        const r = tx.objectStore('kv').get(key)
        r.onsuccess = () => resolve((r.result as { value: unknown } | undefined)?.value)
        r.onerror = () => resolve(undefined)
      } catch { resolve(undefined) }
    }
  })
}
async function showPending() {
  let n = { title: 'SVDA', body: 'Un momento para vos cuando puedas.', tag: 'svda', url: '/#hoy' }
  try {
    const url = (await readKv('serverUrl')) as string | undefined
    const token = (await readKv('serverToken')) as string | undefined
    if (url && token) {
      const r = await fetch(`${url.replace(/\/$/, '')}/api/notify/pending`, { headers: { Authorization: `Bearer ${token}` } })
      if (r.ok) { const j = await r.json(); if (j?.title) n = { ...n, ...j } }
    }
  } catch { /* usar genérico */ }
  await self.registration.showNotification(n.title, { body: n.body, tag: n.tag, icon: '/icon-192.png', badge: '/icon-192.png', data: { url: n.url } })
}
self.addEventListener('push', e => e.waitUntil(showPending()))
self.addEventListener('notificationclick', e => {
  e.notification.close()
  const url = (e.notification.data?.url as string) || '/#hoy'
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const c of all) { if ('focus' in c) { await c.focus(); (c as WindowClient).navigate?.(url); return } }
    await self.clients.openWindow(url)
  })())
})
