// 拾光圣诞：手势资源加速（优先 gzip 流解压 + 本地缓存，失败回源）
const CACHE = 'xmas-assets-v2';
const BASE = '/christmas-tree/xmas-assets/';
const GZ = { '/vendor/mediapipe/wasm/vision_wasm_internal.wasm': BASE + 'vision_wasm_internal.wasm.gz',
             '/public/models/hand_landmarker.task': BASE + 'hand_landmarker.task.gz' };
const TYPE = { '/vendor/mediapipe/wasm/vision_wasm_internal.wasm': 'application/wasm',
               '/public/models/hand_landmarker.task': 'application/octet-stream' };

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  const gz = GZ[u.pathname];
  if (!gz) return;

  const key = u.origin + u.pathname;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(key);
    if (hit) return hit;
    if (typeof DecompressionStream === 'function') {
      try {
        const r = await fetch(gz, { cache: 'force-cache' });
        if (r.ok) {
          const body = r.body.pipeThrough(new DecompressionStream('gzip'));
          const res = new Response(body, { status: 200, headers: { 'Content-Type': TYPE[u.pathname], 'Cache-Control': 'public, max-age=31536000' } });
          const copy = res.clone();
          cache.put(key, copy).catch(() => {});
          return res;
        }
      } catch (e) {}
    }
    try { return await fetch(req); } catch (e) { return new Response('', { status: 504 }); }
  })());
});
