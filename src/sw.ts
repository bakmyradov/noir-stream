/// <reference lib="webworker" />

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: { url: string }[]
}

const CACHE = 'noir-v1'
const MANIFEST = self.__WB_MANIFEST ?? []

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(MANIFEST.map((e) => e.url)))
      .then(() => self.skipWaiting()),
  )
})

// Drop everything that isn't part of this build, so old deploys don't pile up.
async function removeOldFiles() {
  const keep = new Set(MANIFEST.map((e) => new URL(e.url, self.location.href).href))
  const cache = await caches.open(CACHE)
  const requests = await cache.keys()
  await Promise.all(requests.filter((r) => !keep.has(r.url)).map((r) => cache.delete(r)))
}

self.addEventListener('activate', (event) => {
  event.waitUntil(removeOldFiles().then(() => self.clients.claim()))
})

// Network-first for HTML so users get fresh markup on every navigation. Every route is
// the same index.html, so the precached copy covers all of them offline.
async function networkFirst(req: Request): Promise<Response> {
  try {
    return await fetch(req)
  } catch {
    const shell = await caches.match('/index.html')
    return shell ?? new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } })
  }
}

// Stale-while-revalidate for static same-origin assets: serve cached
// instantly, refresh the cache entry in the background.
async function staleWhileRevalidate(req: Request): Promise<Response> {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(req)
  const network = fetch(req)
    .then((res) => {
      if (res.ok) cache.put(req, res.clone()).catch(() => {})
      return res
    })
    .catch(() => null)
  return cached ?? (await network) ?? new Response('Offline', { status: 503 })
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)

  if (req.method !== 'GET' || url.origin !== self.location.origin) return

  // Top-level navigations and explicit HTML requests use network-first.
  const isHtmlNav =
    req.mode === 'navigate' ||
    req.destination === 'document' ||
    req.headers.get('accept')?.includes('text/html')

  if (isHtmlNav) {
    event.respondWith(networkFirst(req))
    return
  }

  event.respondWith(staleWhileRevalidate(req))
})
