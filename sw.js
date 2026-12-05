// فندق الأحلام — يخلي اللعبة تنثبت كتطبيق وتفتح بسرعة
const CACHE = 'hotel-v1';
const SHELL = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co')) return; // الحسابات والحفظ دايماً من النت
  if (req.mode === 'navigate') { // الصفحة: جيب الأحدث من النت، ولو ما فيه نت افتح النسخة المحفوظة
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('/', c)); return r; }).catch(() => caches.match('/')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok && (url.origin === location.origin || url.hostname.includes('fonts.g') || url.hostname.includes('jsdelivr'))) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; })));
});
