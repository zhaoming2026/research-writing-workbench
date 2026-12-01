const root = new URL(self.registration.scope);
const cacheName = 'research-writing-pwa-' + root.pathname + '6eb12d448a7a7367';
const shell = ["index.html", "app.js", "style.css", "browser-api.js", "documents.js", "prompts.js", "task-rules.mjs", "compare.js", "catalog.json", "providers.json", "policy.md", "vendor/fflate/browser.js", "vendor/diff/array.js", "vendor/diff/base.js", "manifest.webmanifest", "mobile-install.js", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
const assets = new Set(shell.map(path => new URL(path, root).pathname));
const home = new URL('index.html', root).pathname;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const prefix = 'research-writing-pwa-' + root.pathname;
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return;
  const path = url.pathname === root.pathname ? home : url.pathname;
  if (!assets.has(path) && !path.startsWith(root.pathname + 'vendor/')) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const key = new URL(path, root).href;
    const local = await cache.match(key);
    if (local) return local;
    const response = await fetch(request);
    if (response.ok && response.type === 'basic') {
      await cache.put(key, response.clone()).catch(() => {});
    }
    return response;
  })());
});
