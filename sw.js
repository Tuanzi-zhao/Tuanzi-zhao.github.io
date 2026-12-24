// 拾光圣诞：手势资源加速（多源竞速 + gzip 流解压 + 本地缓存）
const CACHE = 'xmas-assets-v2';
const BASE = '/christmas-tree/xmas-assets/';
const SRC = [
  'https://raw.githubusercontent.com/Tuanzi-zhao/christmas-tree/gh-pages/xmas-assets/',
  'https://tuanzi-zhao.github.io/christmas-tree/xmas-assets/'
];
const GZ = { '/vendor/mediapipe/wasm/vision_wasm_internal.wasm': 'vision_wasm_internal.wasm.gz',
             '/public/models/hand_landmarker.task': 'hand_landmarker.task.gz' };
const TYPE = { '/vendor/mediapipe/wasm/vision_wasm_internal.wasm': 'application/wasm',
               '/public/models/hand_landmarker.task': 'application/octet-stream' };

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// 第一块数据先到者胜，其余中断；全部失败则 reject
function raceFirst(urls) {
  return new Promise((resolve, reject) => {
    let done = false, failed = 0;
    const ctrls = urls.map(() => new AbortController());
    urls.forEach((url, i) => {
      fetch(url, { credentials: 'omit' }).then((r) => {
        if (!r.ok || !r.body) throw new Error('http ' + r.status);
        const reader = r.body.getReader();
        return reader.read().then((first) => {
          if (first.done || !first.value) throw new Error('empty');
          if (done) { try { ctrls[i].abort(); } catch (e) {} return; }
          done = true;
          ctrls.forEach((c, k) => { if (k !== i) { try { c.abort(); } catch (e) {} } });
          resolve({ reader, first: first.value });
        });
      }).catch(() => {
        failed++;
        if (failed === urls.length && !done) reject(new Error('all sources failed'));
      });
    });
  });
}

function streamFrom(picked) {
  return new ReadableStream({
    start(controller) {
      if (picked.first) controller.enqueue(picked.first);
      const pump = () => {
        picked.reader.read().then(({ done, value }) => {
          if (done) { try { controller.close(); } catch (e) {} return; }
          controller.enqueue(value);
          pump();
        }).catch(() => { try { controller.close(); } catch (e) {} });
      };
      pump();
    },
    cancel() { try { picked.reader.cancel(); } catch (e) {} }
  });
}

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
        const picked = await raceFirst(SRC.map((b) => b + gz));
        const body = streamFrom(picked).pipeThrough(new DecompressionStream('gzip'));
        const res = new Response(body, {
          status: 200,
          headers: { 'Content-Type': TYPE[u.pathname], 'Cache-Control': 'public, max-age=31536000' }
        });
        cache.put(key, res.clone()).catch(() => {});
        return res;
      } catch (e) {}
    }
    try { return await fetch(req); } catch (e) { return new Response('', { status: 504 }); }
  })());
});
