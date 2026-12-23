// 拾光圣诞：手势运行库与手部模型国内加速（jsDelivr 镜像 + 本地缓存），其余请求直通
const MIRROR = 'https://cdn.jsdelivr.net/gh/Tuanzi-zhao/christmas-tree@gh-pages';
const CACHE = 'xmas-assets-v1';

self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });

function mirrorPath(pathname) {
  if (pathname.indexOf('/vendor/mediapipe/') === 0) return MIRROR + pathname;
  if (pathname.indexOf('/public/models/') === 0) return MIRROR + pathname;
  return null;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  const target = mirrorPath(u.pathname);
  if (!target) return;

  const key = u.origin + u.pathname;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(key);
    if (hit) return hit;
    try {
      const res = await fetch(target, { mode: 'cors' });
      if (res && res.ok) { cache.put(key, res.clone()); return res; }
    } catch (e) {}
    try { return await fetch(req); } catch (e) { return new Response('', { status: 504 }); }
  })());
});
