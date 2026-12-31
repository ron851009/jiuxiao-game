const CACHE_NAME = 'jiuxiao-pwa-v17.6.141' + (/^(?:[a-z0-9-]+\.)?jiuxiao-test\.pages\.dev$/.test(self.location.hostname) ? '-test.138' : '');
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];
// 首頁插畫與圖示：逐張下載，缺圖或下載失敗都不影響遊戲安裝與離線遊玩
const ART_ASSETS = [
  './mortal/valley.webp',
  './img/standby.json',
  './img/art/cover.webp',
  './img/art/figure_mask.webp',
  './img/art/fx_thunder.webp',
  './img/art/fx_vortex.webp',
  './img/art/huashen.webp',
  './img/art/jindan.webp',
  './img/art/lianqi.webp',
  './img/art/lianxu.webp',
  './img/art/mortal.webp',
  './img/art/wild.webp',
  './img/art/yuanying.webp',
  './img/art/zhuji.webp',
  './img/boss/beast.webp',
  './img/boss/east.webp',
  './img/boss/home.webp',
  './img/boss/lake.webp',
  './img/boss/mist.webp',
  './img/boss/north.webp',
  './img/boss/peak-huashen.webp',
  './img/boss/peak-jindan.webp',
  './img/boss/peak-lianxu.webp',
  './img/boss/peak-yuanying.webp',
  './img/boss/peak-zhuji.webp',
  './img/boss/ruin.webp',
  './img/boss/valley.webp',
  './img/place/beast.webp',
  './img/place/east.webp',
  './img/place/home.webp',
  './img/place/lake.webp',
  './img/place/mist.webp',
  './img/place/north.webp',
  './img/place/ruin.webp',
  './img/place/valley.webp',
  './img/icons/array.webp',
  './img/icons/art.webp',
  './img/icons/bag.webp',
  './img/icons/cave.webp',
  './img/icons/craft.webp',
  './img/icons/field.webp',
  './img/icons/forge.webp',
  './img/icons/gf.webp',
  './img/icons/hall.webp',
  './img/icons/lw.webp',
  './img/icons/mount.webp',
  './img/icons/pet.webp',
  './img/icons/pill.webp',
  './img/icons/quest.webp',
  './img/icons/rel.webp',
  './img/icons/sect.webp',
  './img/icons/shop.webp',
  './img/icons/talent.webp',
  './img/icons/talis.webp',
  './img/icons/task.webp',
  './img/icons/trade.webp',
  './img/icons/world.webp',
  './img/icons/wt.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)
      .then(() => Promise.all(ART_ASSETS.map((u) => cache.add(u).catch(() => {})))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('jiuxiao-pwa-v') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

function fetchWithTimeout(req, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(req, { cache: 'no-store', signal: ctrl.signal })
    .finally(() => clearTimeout(timer));
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith(
      fetchWithTimeout(req, 3000)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { cacheName: CACHE_NAME }).then((r) => r || caches.match('./index.html', { cacheName: CACHE_NAME })))
    );
    return;
  }

  event.respondWith(
    caches.match(req, { cacheName: CACHE_NAME }).then((cached) => {
      const fetchPromise = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => {
        // A cache miss must still return a Response for offline image requests.
        if (!cached && req.destination === 'image') {
          return new Response(null, {status: 503, headers: {'Cache-Control':'no-store'}});
        }
        return cached;
      });
      return cached || fetchPromise;
    })
  );
});